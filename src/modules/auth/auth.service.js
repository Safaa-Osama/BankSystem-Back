import { REFRESH_SECRET_KEY, SALT_ROUND, SECRET_KEY, } from "../../../config/config.service.js";
import { succesRresponse } from "../../common/utilis/response.js";
import { encrypt } from "../../common/utilis/security/encrypt.js";
import { hash } from "../../common/utilis/security/hash.js";
import { generateToken } from "../../common/utilis/token.js";
import bankAccountModel from "../../database/models/bankAccounts.model.js";
import userModel from "../../database/models/user.model.js";
import * as DB_services from "../../database/mongoDb/db_services.js";

export const signUp = async (req, res, next) => {

    let { userName, email, password, cPassword, age, phone, gender,
        accountNum, userId, balance = 0 } = req.body;

    if (password !== cPassword) {
        throw new Error("Passwords do not match");
    }

    const emailExists = await DB_services.findOne({
        model: userModel,
        filter: { email },
    });

    if (emailExists) {
        throw new Error("Email already exists");
    }

    const user = await DB_services.create({
        model: userModel,
        data: {
            userName,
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
            userId: user._id,
            accountNum,
            status: "active"
        }
    })

    const token = generateToken({
        payload: { id: user._id },
        secretKey: SECRET_KEY,
        option: { expiresIn: 60 * 15 }
    });

    succesRresponse({
        res,
        message: "sign-up successfully",
        status: 201,
        data: { user, account, token },
    })
}


export const signIn = async (req, res, next) => {  // compelete
    let { email, password } = req.body

    const emailExist = await DB_services.findOne({ model: userModel, filter: { email } });
    if (!emailExist) {
        throw new Error("user is not exist", { cause: 400 })
    }

    let refreshToken = generateToken({
        payload: {
            email: user.email,
        },
        secretKey: REFRESH_SECRET_KEY,
        option: { expiresIn: '1y' }
    })

    succesRresponse({
        res, status: 201, message: "logged in successfully", data: { refreshToken }
    })
}

