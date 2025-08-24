"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Blogdelte = exports.updateBlog = exports.createBlog = void 0;
const dataUri_1 = __importDefault(require("../utils/dataUri"));
const cloudinary_1 = __importDefault(require("cloudinary"));
const dbconnection_1 = require("../db/dbconnection");
const TryCatch_1 = __importDefault(require("../TryCatch"));
const rabbitmq_1 = require("../utils/rabbitmq");
exports.createBlog = (0, TryCatch_1.default)(async (req, res) => {
    const { title, description, blogcontent, category } = req.body;
    const file = req.file;
    if (!file) {
        res.status(400).json({
            message: "No file to upload",
        });
        return;
    }
    const fileBuffer = (0, dataUri_1.default)(file);
    if (!fileBuffer || !fileBuffer.content) {
        res.status(400).json({
            message: "Failed to generate buffer",
        });
        return;
    }
    const cloud = await cloudinary_1.default.v2.uploader.upload(fileBuffer.content, {
        folder: "blogs",
    });
    const result = await (0, dbconnection_1.sql) `INSERT INTO blogs (title, description, image, blogcontent,category, author) VALUES (${title}, ${description},${cloud.secure_url},${blogcontent},${category},${req.user?._id}) RETURNING *`;
    await (0, rabbitmq_1.invalidateChacheJob)(["blogs:*"]);
    res.json({
        message: "Blog Created",
        blog: result[0],
    });
});
//update blog
exports.updateBlog = (0, TryCatch_1.default)(async (req, res) => {
    const { id } = req.params;
    const { title, description, blogcontent, category } = req.body;
    const file = req.file;
    const blog = await (0, dbconnection_1.sql) `SELECT * FROM blogs WHERE id=${id}`;
    if (!blog.length) {
        res.status(404).json({
            msg: "blog not found"
        });
        return;
    }
    if (blog[0].author !== req.user?._id) {
        res.status(401).json({
            msg: "You are not authorized to update this blog",
        });
        return;
    }
    let imageUrl = blog[0].image;
    if (file) {
        const fileBuffer = (0, dataUri_1.default)(file);
        if (!fileBuffer || !fileBuffer.content) {
            res.status(400).json({
                message: "Failed to generate buffer",
            });
            return;
        }
        const cloud = await cloudinary_1.default.v2.uploader.upload(fileBuffer.content, {
            folder: "blogs",
        });
        imageUrl = cloud.secure_url;
    }
    const result = await (0, dbconnection_1.sql) `UPDATE blogs SET title=${title}, description=${description}, image=${imageUrl}, blogcontent=${blogcontent}, category=${category} WHERE id=${id} RETURNING *`;
    res.json({
        message: "Blog Updated",
        blog: result[0],
    });
});
//delete blog
exports.Blogdelte = (0, TryCatch_1.default)(async (req, res) => {
    const blog = await (0, dbconnection_1.sql) `SELECT * FROM blogs WHERE id = ${req.params.id}`;
    if (!blog.length) {
        res.status(404).json({
            message: "No blog with this id",
        });
        return;
    }
    if (blog[0].author !== req.user?._id) {
        res.status(401).json({
            message: "You are not author of this blog",
        });
        return;
    }
    await (0, dbconnection_1.sql) `DELETE FROM savedblogs WHERE blogid = ${req.params.id}`;
    await (0, dbconnection_1.sql) `DELETE FROM comments WHERE blogid = ${req.params.id}`;
    await (0, dbconnection_1.sql) `DELETE FROM blogs WHERE id = ${req.params.id}`;
    res.json({
        message: "Blog Delete",
    });
});
