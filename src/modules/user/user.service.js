import { succesRresponse } from "../../common/utilis/response.js"
import userModel from "../../database/models/user.model.js"
import * as DB_service from "../../database/mongoDb/db_services.js"

export const allUserAccounts = async (req, res, next) => {
    const { } = req.params
    const info = await DB_service.findAll({
        model: userModel,
        filter: {

        }

    })
    succesRresponse({ res, data: info })
}