

import { AuthenticatedRequest } from "../middlewares/isAuthenticated";
import getBuffer from "../utils/dataUri";
import cloudinary from "cloudinary";
import { sql } from "../db/dbconnection";
import TryCatch from "../TryCatch";
import { invalidateChacheJob } from "../utils/rabbitmq";
export const createBlog = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { title, description, blogcontent,category } = req.body;
const file=req.file;
 if (!file) {
    res.status(400).json({
      message: "No file to upload",
    });
    return;
  }

  const fileBuffer = getBuffer(file);

  if (!fileBuffer || !fileBuffer.content) {
    res.status(400).json({
      message: "Failed to generate buffer",
    });
    return;
  }

  const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
    folder: "blogs",
  });

  const result =
    await sql`INSERT INTO blogs (title, description, image, blogcontent,category, author) VALUES (${title}, ${description},${cloud.secure_url},${blogcontent},${category},${req.user?._id}) RETURNING *`;

 await invalidateChacheJob(["blogs:*"]);

res.json({
    message: "Blog Created",
    blog: result[0],
  });

});


//update blog


export const updateBlog=TryCatch(async(req:AuthenticatedRequest,res)=>{

const {id}=req.params;

const { title, description, blogcontent, category } = req.body;
const file = req.file;

const blog=await sql `SELECT * FROM blogs WHERE id=${id}`

if(!blog.length){
 res.status(404).json({
  msg:"blog not found"
 })
return


}
if(blog[0].author !==req.user?._id){

  res.status(401).json({
    msg: "You are not authorized to update this blog",
  })
return
}

let imageUrl=blog[0].image

if(file){

  const fileBuffer = getBuffer(file);



  if (!fileBuffer || !fileBuffer.content) {
    res.status(400).json({
      message: "Failed to generate buffer",
    });
    return;
  }

  const cloud = await cloudinary.v2.uploader.upload(fileBuffer.content, {
    folder: "blogs",
  });

  imageUrl = cloud.secure_url;
}

const result = await sql`UPDATE blogs SET title=${title}, description=${description}, image=${imageUrl}, blogcontent=${blogcontent}, category=${category} WHERE id=${id} RETURNING *`;

res.json({
  message: "Blog Updated",
  blog: result[0],
});

})




//delete blog

export const Blogdelte = TryCatch(async (req: AuthenticatedRequest, res) => {
  const blog = await sql`SELECT * FROM blogs WHERE id = ${req.params.id}`;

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

  await sql`DELETE FROM savedblogs WHERE blogid = ${req.params.id}`;
  await sql`DELETE FROM comments WHERE blogid = ${req.params.id}`;
  await sql`DELETE FROM blogs WHERE id = ${req.params.id}`;


  res.json({
    message: "Blog Delete",
  });
});













