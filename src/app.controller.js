import express from 'express';
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from 'express-rate-limit';
import { testDBConnection } from './database/mongoDb/testConnectuon.js';
import { succesRresponse } from './common/utilis/response.js';
import { PORT } from '../config/config.service.js';
import authRouter from './modules/auth/auth.controller.js';
import accountsRouter from './modules/accounts/accounts.controller.js';
import transactionRouter from './modules/transaction/transaction.controller.js';
import adminRouter from './modules/admin/admin.controller.js';
import { globalErrorHandle } from './common/middlewares/error-handle.js';

const app = express();

const bootstrap = async () => {

    if (!PORT) {
        throw new Error("PORT is not defined in .env");
    }

    const limiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        message: "too many request, come back after 15 min",
        legacyHeaders: false,
    });

    app.use(
        cors(),
        helmet(),
        limiter,
        express.json()
    );
    app.use("/uploads", express.static("uploads"));

    app.get('/', (req, res, next) => {
        succesRresponse({
            res,
            message: "Welcome to bank system home ....."
        });
    });

    testDBConnection();

    app.use("/auth", authRouter);
    app.use("/me", accountsRouter);
    app.use("/me/transactions", transactionRouter);
    app.use("/admin", adminRouter);

    app.use('*', (req, res, next) => {
        return next(new Error(`URL "${req.originalUrl}" NOT FOUND`, { cause: 404 }));
    });

    app.use(globalErrorHandle);

    app.listen(PORT, () =>
        console.log(`Your app listening at ${PORT}`)
    );
};

export default bootstrap;

