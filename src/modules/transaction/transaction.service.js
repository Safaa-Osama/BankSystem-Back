import mongoose from "mongoose";
import bankAccontModel from "../../database/models/bankAccounts.model.js";
import transactionModel from "../../database/models/transaction.model.js";
import { succesRresponse } from "../../common/utilis/response.js";

// helper to verify account is active
const getActiveAccount = async (userId) => {
    const account = await bankAccontModel.findOne({ userId });
    if (!account) {
        throw new Error("Bank account not found", { cause: 404 });
    }
    if (account.status !== "active") {
        throw new Error(`Account status is ${account.status}. Frozen/closed accounts cannot perform any operations`, { cause: 400 });
    }
    return account;
};

export const deposit = async (req, res, next) => {
    try {
        const { amount } = req.body;
        const userId = req.user._id.toString();

        const account = await getActiveAccount(userId);

        const balanceBefore = account.balance;
        const balanceAfter = balanceBefore + amount;

        account.balance = balanceAfter;
        await account.save();

        const transaction = await transactionModel.create({
            userAccountId: account._id,
            status: "acceptable",
            type: "deposit",
            amount,
            balanceBefore,
            balanceAfter,
            accountNum: account.accountNum,
            userId
        });

        return succesRresponse({
            res,
            status: 201,
            message: "Deposit successful",
            data: transaction
        });
    } catch (error) {
        return next(error);
    }
};

export const withdraw = async (req, res, next) => {
    try {
        const { amount } = req.body;
        const userId = req.user._id.toString();

        const account = await getActiveAccount(userId);

        if (account.balance < amount) {
            return next(new Error("Insufficient balance (no overdraft allowed)", { cause: 400 }));
        }

        const balanceBefore = account.balance;
        const balanceAfter = balanceBefore - amount;

        account.balance = balanceAfter;
        await account.save();

        const transaction = await transactionModel.create({
            userAccountId: account._id,
            status: "acceptable",
            type: "withdraw",
            amount,
            balanceBefore,
            balanceAfter,
            accountNum: account.accountNum,
            userId
        });

        return succesRresponse({
            res,
            status: 201,
            message: "Withdrawal successful",
            data: transaction
        });
    } catch (error) {
        return next(error);
    }
};

export const transfer = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { amount, recipientAccountNum } = req.body;
        const senderUserId = req.user._id.toString();

        // Find sender account inside session
        const senderAccount = await bankAccontModel.findOne({ userId: senderUserId }).session(session);
        if (!senderAccount) {
            throw new Error("Sender bank account not found", { cause: 404 });
        }
        if (senderAccount.status !== "active") {
            throw new Error(`Sender account is ${senderAccount.status}. Frozen/closed accounts cannot perform any operations`, { cause: 400 });
        }
        if (senderAccount.balance < amount) {
            throw new Error("Insufficient balance for transfer", { cause: 400 });
        }

        // Find recipient account inside session
        const recipientAccount = await bankAccontModel.findOne({ accountNum: recipientAccountNum }).session(session);
        if (!recipientAccount) {
            throw new Error("Recipient account not found", { cause: 404 });
        }
        if (recipientAccount.status !== "active") {
            throw new Error(`Recipient account is ${recipientAccount.status}. Frozen/closed accounts cannot receive transfers`, { cause: 400 });
        }

        if (senderAccount.accountNum === recipientAccountNum) {
            throw new Error("Cannot transfer money to the same account", { cause: 400 });
        }

        // Perform updates
        const senderBalanceBefore = senderAccount.balance;
        const senderBalanceAfter = senderBalanceBefore - amount;
        senderAccount.balance = senderBalanceAfter;
        await senderAccount.save({ session });

        const recipientBalanceBefore = recipientAccount.balance;
        const recipientBalanceAfter = recipientBalanceBefore + amount;
        recipientAccount.balance = recipientBalanceAfter;
        await recipientAccount.save({ session });

        // Create transaction history logs
        const senderTx = await transactionModel.create([{
            userAccountId: senderAccount._id,
            status: "acceptable",
            type: "transfer_out",
            amount,
            balanceBefore: senderBalanceBefore,
            balanceAfter: senderBalanceAfter,
            accountNum: senderAccount.accountNum,
            relatedAccountNum: recipientAccountNum,
            userId: senderUserId
        }], { session });

        await transactionModel.create([{
            userAccountId: recipientAccount._id,
            status: "acceptable",
            type: "transfer_in",
            amount,
            balanceBefore: recipientBalanceBefore,
            balanceAfter: recipientBalanceAfter,
            accountNum: recipientAccountNum,
            relatedAccountNum: senderAccount.accountNum,
            userId: recipientAccount.userId
        }], { session });

        await session.commitTransaction();
        session.endSession();

        return succesRresponse({
            res,
            status: 201,
            message: "Transfer successful",
            data: senderTx[0]
        });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        return next(error);
    }
};

export const getTransactions = async (req, res, next) => {
    try {
        const userId = req.user._id.toString();
        let { page = 1, limit = 10 } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        const transactions = await transactionModel.find({ userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalCount = await transactionModel.countDocuments({ userId });
        const totalPages = Math.ceil(totalCount / limit);

        return succesRresponse({
            res,
            status: 200,
            data: {
                transactions,
                pagination: {
                    page,
                    limit,
                    totalPages,
                    totalCount
                }
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const getTransactionDetails = async (req, res, next) => {
    try {
        const userId = req.user._id.toString();
        const { id } = req.params;

        const transaction = await transactionModel.findOne({ _id: id, userId });
        if (!transaction) {
            return next(new Error("Transaction not found", { cause: 404 }));
        }

        return succesRresponse({
            res,
            status: 200,
            data: transaction
        });
    } catch (error) {
        return next(error);
    }
};

export const getTransactionSummary = async (req, res, next) => {
    try {
        const userId = req.user._id.toString();

        const account = await bankAccontModel.findOne({ userId });
        if (!account) {
            return next(new Error("Bank account not found", { cause: 404 }));
        }

        const depositAggregation = await transactionModel.aggregate([
            {
                $match: {
                    userId,
                    status: "acceptable",
                    type: { $in: ["deposit", "transfer_in"] }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const withdrawalAggregation = await transactionModel.aggregate([
            {
                $match: {
                    userId,
                    status: "acceptable",
                    type: { $in: ["withdraw", "transfer_out"] }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const totalDeposits = depositAggregation[0]?.total || 0;
        const totalWithdrawals = withdrawalAggregation[0]?.total || 0;

        return succesRresponse({
            res,
            status: 200,
            data: {
                currentBalance: account.balance,
                totalDeposits,
                totalWithdrawals
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const getAdminStatement = async (req, res, next) => {
    try {
        // Authorize admin
        if (req.user.role !== "admin") {
            return next(new Error("Forbidden: Admin access only", { cause: 403 }));
        }

        const { from, to, accountNum } = req.query;
        const filter = {};

        if (accountNum) {
            filter.accountNum = accountNum;
        }

        if (from || to) {
            filter.createdAt = {};
            if (from) {
                filter.createdAt.$gte = new Date(from);
            }
            if (to) {
                filter.createdAt.$lte = new Date(to);
            }
        }

        const statements = await transactionModel.find(filter).sort({ createdAt: -1 });

        return succesRresponse({
            res,
            status: 200,
            data: statements
        });
    } catch (error) {
        return next(error);
    }
};
