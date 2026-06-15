import { SECRET_KEY } from "../../../config/config.service.js";
import userModel from "../../database/models/user.model.js";
import * as DB_service from "../../database/mongoDb/db_services.js";
import { verifyToken } from "../utilis/token.js";


export const authontication = async (req, res, next) => {
    try {
        const { authorization } = req.headers;

        if (!authorization) {
            return next(new Error("invalid authorization", { cause: 400 }));
        }

        if (!authorization.startsWith("bearer ")) {
            return next(new Error("invalid token prefix", { cause: 400 }));
        }

        const token = authorization.split(" ")[1];
        const decoded = verifyToken({
            token,
            secretKey: SECRET_KEY
        });

        if (!decoded || !decoded?.id) {
            return next(new Error("invalid authorization !", { cause: 400 }));
        }

        const user = await DB_service.findOne({
            model: userModel,
            filter: { _id: decoded.id },
        });

        if (!user) {
            return next(new Error("user not found", { cause: 400 }));
        }
        req.user = user;
        req.decoded = decoded;

        next();
    } catch (error) {
        next(error);
    }
}

