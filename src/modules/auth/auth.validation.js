import joi from "joi";
import { genderEnum } from "../../common/enums/user.enum.js";
import { generalFields } from "../../common/utilis/generalFields.js";

export const signUpSchema = {
    body: joi.object({
        firstName: generalFields.firstName.required(),
        lastName: generalFields.lastName.required(),
        email: generalFields.email.required(),
        password: generalFields.password.required(),
        cPassword: generalFields.cPassword.required(),
        age: joi.number().min(21).required(),
        phone: generalFields.phone.required(),
        gender: joi.string().valid(...Object.values(genderEnum)),
        profilePicture: joi.string(),
        accountNum: joi.string().required(),
        initialBalance: joi.number().min(0).default(0)
    }).required()
}

export const signInSchema = {
    body: joi.object({
        email: generalFields.email.required(),
        password: generalFields.password.required(),
    }).required()
}

