
import express from 'express'
import router from './router/router';
import dotenv from 'dotenv'
import cors from "cors";
import { createClient } from 'redis';
import { startCacheConsumer } from './utils/consumer';
dotenv.config();


const app = express();


export const redisClient = createClient({
  url: process.env.REDIS_URL,
});

startCacheConsumer()
redisClient
  .connect()
  .then(() => console.log("Connected to redis"))
  .catch(console.error);



app.use(express.json());
app.use(cors());
const port = process.env.PORT ;

app.use('/app/v3',router)

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});



