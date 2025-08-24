"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("../controller/user.controller");
const multer_1 = __importDefault(require("../middlewares/multer"));
const isAuthenticated_1 = require("../middlewares/isAuthenticated");
const router = express_1.default.Router();
router.post('/register', multer_1.default, user_controller_1.register);
router.post('/login', user_controller_1.login);
router.get('/me', isAuthenticated_1.isAuth, user_controller_1.myProfile);
router.get('/user/:id', user_controller_1.getUserProfile);
router.get('/users', isAuthenticated_1.isAuth, user_controller_1.getallUser);
exports.default = router;
