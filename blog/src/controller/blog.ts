
import axios from "axios";
import TryCatch from "../TryCatch";
import { redisClient } from "..";
import { AuthenticatedRequest } from "../middleware/isAuth";
import { sql } from "../db/dbconnection";
export const getAllBlogs=TryCatch(async(req,res)=>{

  const { searchQuery, category } = req.query;
  const cacheKey = `blogs:${searchQuery}:${category}`;

   const cached= await redisClient.get(cacheKey)
   if(cached){
    console.log("server from cache");
    res.json(JSON.parse(cached))
    return
   }


let blogs
 if (searchQuery && category) {
    blogs = await sql`SELECT * FROM blogs WHERE (title ILIKE ${
      "%" + searchQuery + "%"
    } OR description ILIKE ${
      "%" + searchQuery + "%"
    }) AND category = ${category} ORDER BY create_at DESC`;
  } else if (searchQuery) {
    blogs = await sql`SELECT * FROM blogs WHERE (title ILIKE ${
      "%" + searchQuery + "%"
    } OR description ILIKE ${"%" + searchQuery + "%"}) ORDER BY create_at DESC`;
  } else if (category) {
    blogs =
      await sql`SELECT * FROM blogs WHERE category=${category} ORDER BY create_at DESC`;
  } else {
    blogs = await sql`SELECT * FROM blogs ORDER BY create_at DESC`;
  }

console.log('server from db');
await redisClient.set(cacheKey, JSON.stringify(blogs), {
  EX: 60 * 60, // 1 hour expiration
});
res.json(blogs);
});


export const getSingleBlog = TryCatch(async (req, res) => {
 // const port = process.env.USER_SERVICE;
  /// console.log(port)
const blogid=req.params.id  

const cacheKey=`blog:${blogid}`

const cached = await redisClient.get(cacheKey);

if (cached) {
  console.log("server from cache");
  res.json(JSON.parse(cached));
  return;
}

const blog = await sql`SELECT * FROM blogs WHERE id = ${blogid}`;

 if (blog.length === 0) {
    res.status(404).json({
      message: "no blog with this id",
    });
    return;
  }

const {data}= await axios.get(
      `${process.env.USER_SERVICE}/app/auth/user/${blog[0].author}`
 );

 console.log(data);
  const response = { ...blog[0], author: data };
await redisClient.set(cacheKey, JSON.stringify(response))
 res.json(response);
});



//add comments
export const addComment = TryCatch(async (req: AuthenticatedRequest, res) => {
  const { id: blogid } = req.params;
  const { comment } = req.body;

  await sql`INSERT INTO comments (comment, blogid, userid, username) VALUES (${comment}, ${blogid}, ${req.user?._id}, ${req.user?.name}) RETURNING *`;

  res.json({
    message: "Comment Added",
  });
});


//select id comments cheak

export const getAllComments = TryCatch(async (req, res) => {
  const { id } = req.params;

  const comments =
    await sql`SELECT * FROM comments WHERE blogid = ${id} ORDER BY create_at DESC`;

  res.json(comments);
});

//delete comment
export const deleteComment = TryCatch(
  async (req: AuthenticatedRequest, res) => {
    const { commentid } = req.params;

    const comment = await sql`SELECT * FROM comments WHERE id = ${commentid}`;

    console.log(comment);

    if (comment[0].userid !== req.user?._id) {
      res.status(401).json({
        message: "You are not owner of this comment",
      });
      return;
    }

    await sql`DELETE FROM comments WHERE id = ${commentid}`;

    res.json({
      message: "Comment Deleted",
    });
  }
);


