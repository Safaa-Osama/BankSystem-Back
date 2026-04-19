import mongoose from "mongoose";

const beneficiarySchema = new mongoose.Schema(
    {
        receiverId: {
            type: mongoose.Types.ObjectId,
            required: true,
        },

        bankName: {
            type: String,
            required: true,
            trim: true,
        },

        nickName: {
            type: String,
            required: true,
            trim: true,
        },

        accountNum: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        ownerUserId: {
            type: mongoose.Types.ObjectId,
            ref: "user",
            required: true,
        },
    },
    { timestamps: true }
);

const beneficiaryModel =
    mongoose.models.beneficiary || mongoose.model("beneficiary", beneficiarySchema);

export default beneficiaryModel;