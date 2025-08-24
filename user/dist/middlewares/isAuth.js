"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userScema_1 = require("../userModel/userScema");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const isAuth = async (req, res, next) => {
    try {
        const token = req.headers.token;
        if (!token) {
            res.status(403).json({
                message: "Please Login",
            });
            return;
        }
        const decodedValue = jsonwebtoken_1.default.verify(token, process.env.JWT_SEC);
        if (!decodedValue || !decodedValue._id) {
            res.status(403).json({
                message: "Invalid token",
            });
            return;
        }
        const userId = decodedValue._id;
        const user = await userScema_1.User.findById(userId).select("-password");
        console.log(user);
        if (!user) {
            res.status(403).json({
                message: "User Not found",
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (error) {
        res.status(403).json({
            message: "Please Login",
        });
    }
};
exports.isAuth = isAuth;
