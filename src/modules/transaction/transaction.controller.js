import { Router } from "express";
import * as TS from "./transaction.service.js";
import { validation } from "../../common/middlewares/validation.js";
import { authontication } from "../../common/middlewares/authontication.js";
import { depositSchema, withdrawSchema, transferSchema } from "./transaction.validation.js";

const transactionRouter = Router();

transactionRouter.post("/deposit", authontication, validation(depositSchema), TS.deposit);
transactionRouter.post("/withdraw", authontication, validation(withdrawSchema), TS.withdraw);
transactionRouter.post("/transfer", authontication, validation(transferSchema), TS.transfer);
transactionRouter.get("/summary", authontication, TS.getTransactionSummary);
transactionRouter.get("/", authontication, TS.getTransactions);
transactionRouter.get("/:id", authontication, TS.getTransactionDetails);

export default transactionRouter;

