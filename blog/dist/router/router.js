"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const blog_1 = require("../controller/blog");
const isAuth_1 = require("../middleware/isAuth");
const router = express_1.default.Router();
router.get('/getall', blog_1.getAllBlogs);
router.get('/blog/:id', blog_1.getSingleBlog);
router.post("/comment/:id", isAuth_1.isAuth, blog_1.addComment);
router.get("/comments/:id", blog_1.getAllComments);
router.delete("/comment/:commentid", isAuth_1.isAuth, blog_1.deleteComment);
exports.default = router;
