

import { User } from "../userModel/userScema";
import TryCatch from "../TryCatch";
import bcrypt from "bcrypt"; 
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";
import getBuffer from "../utils/dataUri";
import { AuthenticatedRequest } from "../middlewares/isAuthenticated";


export const register=TryCatch(async(req,res)=>{
 try {
  const { email, name, password, role,linkdin, facebook, instagram } = req.body;

      const file=req.file
    
      if(!file){
        res.status(400).json({
          msg:"No file to upload"
        })
      }

  const hashedPassword = await bcrypt.hash(password, 10);

  const fileBuffer=getBuffer(file)
   if (!fileBuffer || !fileBuffer.content) {
      res.status(400).json({
        message: "Failed to generate buffer",
      });
      return;
    }
 const cloud=await cloudinary.uploader.upload(fileBuffer.content,{
  folder:"blogs"
})
 let user=await User.findOne({email})
  if (user) {
      return res
        .status(400)
        .json({ message: "User already exists with this email" });
    }

  user = await  User.create({
  email,
  name,
  password: hashedPassword,
  role,
  photo:cloud.secure_url,
  linkdin,
  facebook,
  instagram
});

  const token = jwt.sign({ _id: user._id }, process.env.JWT_SEC as string, {
    expiresIn: "7d",
  });


      await user.save()
     return res.status(201).json({msg:"completed",user,token})

     
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Internal Server error" });
    }

});



export const login = TryCatch(async (req, res) => {
  const { email, name,photo } = req.body;

let user =await User.findOne({ email });
  if (!user) {
   user=await User.create({
    name,
    email,
    image:photo
   })
   }
  const token = jwt.sign({ user }, process.env.JWT_SEC as string, {
    expiresIn: "5d",
     })
 res.status(200).json({
    message: "Login success",
    token,
    user,
  })

});

//const user profile

export const myProfile = TryCatch(async (req: AuthenticatedRequest, res) => {
  const user = req.user;
  console.log(user)
  res.json(user);
})


export const getUserProfile = TryCatch(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404).json({
      message: "No user with this id",
    });
    return;
  }

  res.json(user);
});


export const getallUser = TryCatch(async (req: AuthenticatedRequest, res) => {
  const users = await User.find();
  res.json(users);
})

