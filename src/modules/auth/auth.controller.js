import { Router } from "express";
import * as AS from "./auth.service.js"
import { validation } from "../../common/middlewares/validation.js";
import { signInSchema, signUpSchema } from "./auth.validation.js";

const authRouter = Router();

authRouter.post("/sign-up",validation(signUpSchema), AS.signUp)
authRouter.post("/sign-in", validation(signInSchema), AS.signIn)


export default authRouter

