"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getallUser = exports.getUserProfile = exports.myProfile = exports.login = exports.register = void 0;
const userScema_1 = require("../userModel/userScema");
const TryCatch_1 = __importDefault(require("../TryCatch"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const cloudinary_1 = require("cloudinary");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const dataUri_1 = __importDefault(require("../utils/dataUri"));
exports.register = (0, TryCatch_1.default)(async (req, res) => {
    try {
        const { email, name, password, role, linkdin, facebook, instagram } = req.body;
        const file = req.file;
        if (!file) {
            res.status(400).json({
                msg: "No file to upload"
            });
        }
        const hashedPassword = await bcrypt_1.default.hash(password, 10);
        const fileBuffer = (0, dataUri_1.default)(file);
        if (!fileBuffer || !fileBuffer.content) {
            res.status(400).json({
                message: "Failed to generate buffer",
            });
            return;
        }
        const cloud = await cloudinary_1.v2.uploader.upload(fileBuffer.content, {
            folder: "blogs"
        });
        let user = await userScema_1.User.findOne({ email });
        if (user) {
            return res
                .status(400)
                .json({ message: "User already exists with this email" });
        }
        user = await userScema_1.User.create({
            email,
            name,
            password: hashedPassword,
            role,
            photo: cloud.secure_url,
            linkdin,
            facebook,
            instagram
        });
        const token = jsonwebtoken_1.default.sign({ _id: user._id }, process.env.JWT_SEC, {
            expiresIn: "7d",
        });
        await user.save();
        return res.status(201).json({ msg: "completed", user, token });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Internal Server error" });
    }
});
exports.login = (0, TryCatch_1.default)(async (req, res) => {
    const { email, name, photo } = req.body;
    let user = await userScema_1.User.findOne({ email });
    if (!user) {
        user = await userScema_1.User.create({
            name,
            email,
            image: photo
        });
    }
    const token = jsonwebtoken_1.default.sign({ user }, process.env.JWT_SEC, {
        expiresIn: "5d",
    });
    res.status(200).json({
        message: "Login success",
        token,
        user,
    });
});
//const user profile
exports.myProfile = (0, TryCatch_1.default)(async (req, res) => {
    const user = req.user;
    console.log(user);
    res.json(user);
});
exports.getUserProfile = (0, TryCatch_1.default)(async (req, res) => {
    const user = await userScema_1.User.findById(req.params.id);
    if (!user) {
        res.status(404).json({
            message: "No user with this id",
        });
        return;
    }
    res.json(user);
});
exports.getallUser = (0, TryCatch_1.default)(async (req, res) => {
    const users = await userScema_1.User.find();
    res.json(users);
});
