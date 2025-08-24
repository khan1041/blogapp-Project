


import express from 'express'
//import router from './userroute/userroute.js'
import conectedDb from './db/dbconnection.js'
import fileUpload from 'express-fileupload'
import { v2 as cloudinary } from "cloudinary";
import cors from 'cors'
import router from './router/user.router.js';
import dotenv from 'dotenv'

dotenv.config()
const app=express()

app.use(express.json())
app.use(cors())

cloudinary.config({ 
 cloud_name:process.env.CLOUD_NAME, 
 api_key:process.env. CLOUD_API_KEY, 
 api_secret:process.env.API_SECRET_KEY 
 // Click 'View API Keys' above to copy your API secret
}); 

app.use("/app/auth",router)
const port = process.env.PORT ;
conectedDb().then(()=>{
  app.listen(port,()=>{
   console.log(`surver is running at port:${port}`)    
  })
})

