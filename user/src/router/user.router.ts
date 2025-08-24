


import express from 'express'
import { register,login,myProfile,getallUser,getUserProfile } from '../controller/user.controller'
import uploadFile from '../middlewares/multer'
import { isAuth } from '../middlewares/isAuthenticated'
const router=express.Router()
router.post('/register',uploadFile,register)
router.post('/login',login)
router.get('/me',isAuth,myProfile)
router.get('/user/:id',getUserProfile)
router.get('/users',isAuth,getallUser)
export default router
