

import express, { Router } from 'express'
import { getAllBlogs,getSingleBlog,addComment,getAllComments,deleteComment } from '../controller/blog'
import { isAuth } from '../middleware/isAuth'
const router=express.Router()
router.get('/getall',getAllBlogs)
router.get('/blog/:id',getSingleBlog)
router.post("/comment/:id", isAuth, addComment);
router.get("/comments/:id", getAllComments);
router.delete("/comment/:commentid", isAuth, deleteComment);
export default router