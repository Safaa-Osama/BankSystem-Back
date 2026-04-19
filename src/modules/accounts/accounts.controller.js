import { Router } from "express";
import * as AS from "./accounts.service.js"
import { validation } from "../../common/middlewares/validation.js";

const accountsRouter = Router({mergeParams: true});

accountsRouter.post("/get-info", AS.getInfo)  

export default accountsRouter

