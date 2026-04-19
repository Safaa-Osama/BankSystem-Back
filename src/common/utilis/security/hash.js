
import { hashSync, compareSync } from "bcrypt"
import { SALT_ROUND } from "../../../../config/config.service.js"



export const hash = ({ text, salt_round = SALT_ROUND }) => {
    return hashSync(text, salt_round)
}

export const compare = ({ text, cipherTxt }) => {
    return compareSync(text, cipherTxt)
}