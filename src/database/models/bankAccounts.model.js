import mongoose from "mongoose";
import { statusEnum } from "../../common/enums/account.enum.js";
import { v4 as uuidv4 } from 'uuid'

const bankAccontschema = new mongoose.Schema(
    {
        // accountId: {
        //     type: mongoose.Types.ObjectId,
        //     required: true,
        // },
        status: {
            type: String,
            enum: Object.values(statusEnum),
            default: statusEnum.active
        },

        balance: {
            type: Number,
            required: true,
            default: 0
        },
        accountNum: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        userId: {
            type: String,
            default: uuidv4,
            ref: "user",
            required: true,
        },
    },
    { timestamps: true }
);

const bankAccontModel =
    mongoose.models.bankAccont || mongoose.model("bankAccont", bankAccontschema);

export default bankAccontModel;