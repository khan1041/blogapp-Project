"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redisClient = void 0;
const express_1 = __importDefault(require("express"));
const router_1 = __importDefault(require("./router/router"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const redis_1 = require("redis");
const consumer_1 = require("./utils/consumer");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.redisClient = (0, redis_1.createClient)({
    url: process.env.REDIS_URL,
});
(0, consumer_1.startCacheConsumer)();
exports.redisClient
    .connect()
    .then(() => console.log("Connected to redis"))
    .catch(console.error);
app.use(express_1.default.json());
app.use((0, cors_1.default)());
const port = process.env.PORT;
app.use('/app/v3', router_1.default);
app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
