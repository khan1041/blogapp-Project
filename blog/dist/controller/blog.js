"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteComment = exports.getAllComments = exports.addComment = exports.getSingleBlog = exports.getAllBlogs = void 0;
const axios_1 = __importDefault(require("axios"));
const TryCatch_1 = __importDefault(require("../TryCatch"));
const __1 = require("..");
const dbconnection_1 = require("../db/dbconnection");
exports.getAllBlogs = (0, TryCatch_1.default)(async (req, res) => {
    const { searchQuery, category } = req.query;
    const cacheKey = `blogs:${searchQuery}:${category}`;
    const cached = await __1.redisClient.get(cacheKey);
    if (cached) {
        console.log("server from cache");
        res.json(JSON.parse(cached));
        return;
    }
    let blogs;
    if (searchQuery && category) {
        blogs = await (0, dbconnection_1.sql) `SELECT * FROM blogs WHERE (title ILIKE ${"%" + searchQuery + "%"} OR description ILIKE ${"%" + searchQuery + "%"}) AND category = ${category} ORDER BY create_at DESC`;
    }
    else if (searchQuery) {
        blogs = await (0, dbconnection_1.sql) `SELECT * FROM blogs WHERE (title ILIKE ${"%" + searchQuery + "%"} OR description ILIKE ${"%" + searchQuery + "%"}) ORDER BY create_at DESC`;
    }
    else if (category) {
        blogs =
            await (0, dbconnection_1.sql) `SELECT * FROM blogs WHERE category=${category} ORDER BY create_at DESC`;
    }
    else {
        blogs = await (0, dbconnection_1.sql) `SELECT * FROM blogs ORDER BY create_at DESC`;
    }
    console.log('server from db');
    await __1.redisClient.set(cacheKey, JSON.stringify(blogs), {
        EX: 60 * 60, // 1 hour expiration
    });
    res.json(blogs);
});
exports.getSingleBlog = (0, TryCatch_1.default)(async (req, res) => {
    // const port = process.env.USER_SERVICE;
    /// console.log(port)
    const blogid = req.params.id;
    const cacheKey = `blog:${blogid}`;
    const cached = await __1.redisClient.get(cacheKey);
    if (cached) {
        console.log("server from cache");
        res.json(JSON.parse(cached));
        return;
    }
    const blog = await (0, dbconnection_1.sql) `SELECT * FROM blogs WHERE id = ${blogid}`;
    if (blog.length === 0) {
        res.status(404).json({
            message: "no blog with this id",
        });
        return;
    }
    const { data } = await axios_1.default.get(`${process.env.USER_SERVICE}/app/auth/user/${blog[0].author}`);
    console.log(data);
    const response = { ...blog[0], author: data };
    await __1.redisClient.set(cacheKey, JSON.stringify(response));
    res.json(response);
});
//add comments
exports.addComment = (0, TryCatch_1.default)(async (req, res) => {
    const { id: blogid } = req.params;
    const { comment } = req.body;
    await (0, dbconnection_1.sql) `INSERT INTO comments (comment, blogid, userid, username) VALUES (${comment}, ${blogid}, ${req.user?._id}, ${req.user?.name}) RETURNING *`;
    res.json({
        message: "Comment Added",
    });
});
//select id comments cheak
exports.getAllComments = (0, TryCatch_1.default)(async (req, res) => {
    const { id } = req.params;
    const comments = await (0, dbconnection_1.sql) `SELECT * FROM comments WHERE blogid = ${id} ORDER BY create_at DESC`;
    res.json(comments);
});
//delete comment
exports.deleteComment = (0, TryCatch_1.default)(async (req, res) => {
    const { commentid } = req.params;
    const comment = await (0, dbconnection_1.sql) `SELECT * FROM comments WHERE id = ${commentid}`;
    console.log(comment);
    if (comment[0].userid !== req.user?._id) {
        res.status(401).json({
            message: "You are not owner of this comment",
        });
        return;
    }
    await (0, dbconnection_1.sql) `DELETE FROM comments WHERE id = ${commentid}`;
    res.json({
        message: "Comment Deleted",
    });
});
