import mongoose from "mongoose";
import { genderEnum, roleEnum } from "../../common/enums/user.enum.js";
import { v4 as uuidv4 } from 'uuid'



const userSchema = new mongoose.Schema({
    ownerId: {
        type: String,
        unique: true,
        default:uuidv4,
        required: true
    },
    firstName: {
        type: String,
        minLength: [3, "name must be at least 3 char"],
        maxLength: [10, "name must be not more than 10 char"],
        required: true,
        trim: true
    },
    lastName: {
        type: String,
        minLength: [3, "name must be at least 3 char"],
        maxLength: [10, "name must be not more than 10 char"],
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    confirmedEmail: {
        type: Boolean,
        default: false
    },
    password: {
        type: String,
        minLength: 6,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    age: {
        type: Number, min: 21
    },

    gender: {
        type: String,
        enum: Object.values(genderEnum),
        default: genderEnum.male
    },
    role: {
        type: String,
        enum: Object.values(roleEnum),
        default: roleEnum.user
    },
    profilePicture: String
}, {
    timestamps: true,
    strictQuery: true,
    strict: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }

});

userSchema.virtual("userName")
    .get(function () {
        return this.firstName + " " + this.lastName
    }).set(function (value) {
        const [firstName, lastName] = value.split(" ")
        this.set({ firstName, lastName })
    })
const userModel = mongoose.models.user || mongoose.model("user", userSchema);


export default userModel;