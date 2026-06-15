import { Router } from "express";
import { authontication } from "../../common/middlewares/authontication.js";
import { validation } from "../../common/middlewares/validation.js";
import { statementSchema } from "../transaction/transaction.validation.js";
import { getAdminStatement } from "../transaction/transaction.service.js";

const adminRouter = Router();

adminRouter.get("/account/statement", authontication, validation(statementSchema), getAdminStatement);

export default adminRouter;
