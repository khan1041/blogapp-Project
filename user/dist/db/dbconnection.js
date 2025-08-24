"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
//const uri=process.env.url
const conectedDb = async () => {
    try {
        await mongoose_1.default.connect("mongodb+srv://skshimul79977007:tiBPI7LUbBnOwdoE@cluster0.cwfmg5j.mongodb.net/blogappUser");
        console.log("conceted done to db");
    }
    catch (error) {
        console.error("database connected faill");
        process.exit(0);
    }
};
exports.default = conectedDb;
