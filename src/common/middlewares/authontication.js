import { SECRET_KEY } from "../../../config/config.service.js";
import userModel from "../../database/models/user.model.js";
import * as  DB_service from "../../database/mongoDb/db_services"


export const authontication = async (req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization) {
        throw new Error("invalid authorization");
    }

    const decoded = verifyToken({
        token: authorization.split(" ")[1],
        secretKey: SECRET_KEY
    })

    if (!decoded || !decoded?.id) {
        throw new Error("invalid authorization !")
    }

    const user = await DB_service.findOneSelect({
        model: userModel,
        filter: { _id: decoded.id },
    });

    if (!user) {
        throw new Error("user not found", { cause: 400 })
    }
    req.user = user
    req.decoded = decoded

    next();
}

