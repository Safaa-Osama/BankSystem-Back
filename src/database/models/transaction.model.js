import mongoose from "mongoose";
import { status2Enum, typeEnum } from "../../common/enums/transaction.enum.js";
import { v4 as uuidv4 } from 'uuid';

const transactionschema = new mongoose.Schema(
    {
        userAccountId: {
            type: mongoose.Types.ObjectId,
            required: true,
            ref: "bankAccont"
        },

        status: {
            type: String,
            enum: Object.values(status2Enum),
            default: status2Enum.acceptable
        },

        type: {
            type: String,
            enum: Object.values(typeEnum),
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: [0.01, "Amount must be > 0"]
        },

        balanceBefore: {
            type: Number,
            required: true
        },

        balanceAfter: {
            type: Number,
            required: true
        },

        accountNum: {
            type: String,
            required: true,
            trim: true
        },

        relatedAccountNum: {
            type: String,
            trim: true
        },

        userId: {
            type: String,
            required: true,
            ref: "user"
        }
    },
    { timestamps: true }
);

const transactionModel =
    mongoose.models.transaction || mongoose.model("transaction", transactionschema);

export default transactionModel;