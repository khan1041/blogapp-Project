"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("../middlewares/multer"));
const blog_controllers_1 = require("../controllers/blog.controllers");
const isAuthenticated_1 = require("../middlewares/isAuthenticated");
const router = express_1.default.Router();
router.post('/blogs', isAuthenticated_1.isAuth, multer_1.default, blog_controllers_1.createBlog);
router.put('/blogs/:id', isAuthenticated_1.isAuth, multer_1.default, blog_controllers_1.updateBlog);
router.delete('/blogs/:id', isAuthenticated_1.isAuth, blog_controllers_1.Blogdelte);
exports.default = router;
