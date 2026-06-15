import { succesRresponse } from "../../common/utilis/response.js";
import * as DB_services from "../../database/mongoDb/db_services.js";
import bankAccontModel from "../../database/models/bankAccounts.model.js";

export const getMyAccountInfo = async (req, res, next) => {
    try {
        const account = await DB_services.findOne({
            model: bankAccontModel,
            filter: { userId: req.user._id.toString() },
        });

        if (!account) {
            return next(new Error("Bank account not found", { cause: 404 }));
        }

        return succesRresponse({
            res,
            status: 200,
            data: account,
        });
    } catch (error) {
        return next(error);
    }
}