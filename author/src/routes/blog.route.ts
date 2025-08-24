

import express from 'express'
import uploadFile from '../middlewares/multer'
import { createBlog, updateBlog,Blogdelte } from '../controllers/blog.controllers'
import { isAuth } from '../middlewares/isAuthenticated'
const router=express.Router()

router.post('/blogs',isAuth,uploadFile,createBlog)
router.put('/blogs/:id',isAuth,uploadFile,updateBlog)
router.delete('/blogs/:id',isAuth,Blogdelte)
export default router







