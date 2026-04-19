import joi from "joi";
import { genderEnum } from "../../common/enums/user.enum.js";
import { generalFields } from "../../common/utilis/generalFields.js";
// import { statusEnum } from "../../common/enums/account.enum.js";

export const signUpSchema = {
    body: joi.object({
        userName: generalFields.userName.required(),
        email: generalFields.email.required(),
        password: generalFields.password.required(),
        cPassword: generalFields.cPassword.required(),
        age: joi.number().required(),
        phone: generalFields.phone.required(),
        gender: joi.string().valid(...Object.values(genderEnum)),
        profilePicture: joi.string(),
        accountNum:joi.string().required(),
    }).required(),
    // file: generalFields.file
}

export const signInSchema = {
    body: joi.object({
        email: generalFields.email.required(),
        password: generalFields.password.required(),
    })
}
