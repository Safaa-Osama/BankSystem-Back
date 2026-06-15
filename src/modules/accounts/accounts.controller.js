import { Router } from "express";
import * as AS from "./accounts.service.js";
import { authontication } from "../../common/middlewares/authontication.js";

const accountsRouter = Router({mergeParams: true});

accountsRouter.get("/account", authontication, AS.getMyAccountInfo);

export default accountsRouter;


