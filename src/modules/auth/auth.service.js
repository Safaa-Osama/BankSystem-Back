import { REFRESH_SECRET_KEY, SALT_ROUND, SECRET_KEY, } from "../../../config/config.service.js";
import { succesRresponse } from "../../common/utilis/response.js";
import { encrypt } from "../../common/utilis/security/encrypt.js";
import { hash, compare } from "../../common/utilis/security/hash.js";
import { generateToken } from "../../common/utilis/token.js";
import bankAccountModel from "../../database/models/bankAccounts.model.js";
import userModel from "../../database/models/user.model.js";
import * as DB_services from "../../database/mongoDb/db_services.js";

export const signUp = async (req, res, next) => {
    try {
        let { firstName, lastName, email, password, cPassword, age, phone, gender,
            accountNum, initialBalance = 0 } = req.body;

        if (password !== cPassword) {
            return next(new Error("Passwords do not match", { cause: 400 }));
        }

        const emailExists = await DB_services.findOne({
            model: userModel,
            filter: { email },
        });

        if (emailExists) {
            return next(new Error("Email already exists", { cause: 400 }));
        }

        const accountExists = await DB_services.findOne({
            model: bankAccountModel,
            filter: { accountNum },
        });

        if (accountExists) {
            return next(new Error("Account number already exists", { cause: 400 }));
        }

        const user = await DB_services.create({
            model: userModel,
            data: {
                firstName,
                lastName,
                email,
                password: hash({ text: password, salt_round: SALT_ROUND }),
                age,
                phone: encrypt(phone),
                gender,
            }
        });

        const account = await DB_services.create({
            model: bankAccountModel,
            data: {
                userId: user._id.toString(),
                accountNum,
                balance: initialBalance,
                status: "active"
            }
        });

        const token = generateToken({
            payload: { id: user._id, role: user.role },
            secretKey: SECRET_KEY,
            option: { expiresIn: "1h" }
        });

        // Omit password from output
        const userObj = user.toObject();
        delete userObj.password;

        return succesRresponse({
            res,
            message: "User registered successfully",
            status: 201,
            data: { user: userObj, account, token },
        });
    } catch (error) {
        return next(error);
    }
}

export const signIn = async (req, res, next) => {
    try {
        let { email, password } = req.body;

        const user = await DB_services.findOne({ model: userModel, filter: { email } });
        if (!user) {
            return next(new Error("Invalid email or password", { cause: 400 }));
        }

        const isMatch = compare({ text: password, cipherTxt: user.password });
        if (!isMatch) {
            return next(new Error("Invalid email or password", { cause: 400 }));
        }

        const token = generateToken({
            payload: { id: user._id, role: user.role },
            secretKey: SECRET_KEY,
            option: { expiresIn: "1h" }
        });

        const refreshToken = generateToken({
            payload: { id: user._id, role: user.role },
            secretKey: REFRESH_SECRET_KEY,
            option: { expiresIn: '1y' }
        });

        return succesRresponse({
            res,
            status: 200,
            message: "Logged in successfully",
            data: { token, refreshToken }
        });
    } catch (error) {
        return next(error);
    }
}

