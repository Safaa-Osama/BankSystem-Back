import { config } from "dotenv";
import { resolve } from "node:path";

let envPath = {
    development: resolve("config/.env.development"),
    production: resolve("config/.env.production")
}
config({
    path: envPath[process.env.NODE_ENV]
});

let PORT = process.env.PORT;
let DB_URI = process.env.DB_URI;

let SALT_ROUND = Number(process.env.SALT_ROUND)
let REFRESH_SECRET_KEY = process.env.REFRESH_SECRET_KEY
let SECRET_KEY = process.env.SECRET_KEY



export {
    PORT, DB_URI,
    SALT_ROUND,
    SECRET_KEY,REFRESH_SECRET_KEY
};
