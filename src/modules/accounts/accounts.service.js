import { succesRresponse } from "../../common/utilis/response.js";
import * as DB_services from "../../database/mongoDb/db_services.js";
import bankAccontModel from "../../database/models/bankAccounts.mdel.js";

export const getInfo = async (req, res, next) => {

    const allAccounts = await DB_services.findAll({
        model: bankAccontModel,
        filter: { userId: req.params.userId },
    });

    return succesRresponse({
        res,
        status: 200,
        data: allAccounts,
    });
}