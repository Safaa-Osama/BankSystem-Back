import mongoose from "mongoose";
import { statusEnum } from "../../common/enums/account.enum.js";
import { status2Enum } from "../../common/enums/transaction.enum.js";
import { v4 as uuidv4 } from 'uuid'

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
            default: status2Enum.bending
        },

        balance: {
            type: Number,
            required: true,
        },

        accountNum: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        userId: {
            type: String,
            unique: true,
            default: uuidv4,
            required: true,
            ref: "user",
        },
    },
    { timestamps: true }
);

const transactionModel =
    mongoose.models.transaction || mongoose.model("transaction", transactionschema);

export default transactionModel;