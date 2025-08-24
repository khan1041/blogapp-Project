"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
//import router from './userroute/userroute.js'
const dbconnection_js_1 = __importDefault(require("./db/dbconnection.js"));
const cloudinary_1 = require("cloudinary");
const cors_1 = __importDefault(require("cors"));
const user_router_js_1 = __importDefault(require("./router/user.router.js"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)());
cloudinary_1.v2.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.API_SECRET_KEY
    // Click 'View API Keys' above to copy your API secret
});
app.use("/app/auth", user_router_js_1.default);
const port = process.env.PORT;
(0, dbconnection_js_1.default)().then(() => {
    app.listen(port, () => {
        console.log(`surver is running at port:${port}`);
    });
});
