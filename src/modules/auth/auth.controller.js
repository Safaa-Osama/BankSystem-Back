import { Router } from "express";
import * as AS from "./auth.service.js"
import { validation } from "../../common/middlewares/validation.js";
import { signInSchema, signUpSchema } from "./auth.validation.js";

const authRouter = Router();

authRouter.post("/register", validation(signUpSchema), AS.signUp)
authRouter.post("/login", validation(signInSchema), AS.signIn)



export default authRouter

