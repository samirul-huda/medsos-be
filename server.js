import express from "express";
import AuthRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.routes.js";
import followRouter from "./routes/follow.route.js";
import feedRouter from "./routes/feed.route.js";
import commentRouter from "./routes/comment.route.js";
import likeRouter from "./routes/like.routes.js";
import bookmarkRouter from "./routes/bookmark.route.js";
import "dotenv/config";
import cors from "cors";

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

app.use("/api/auth", AuthRouter);
app.use("/api/user", userRouter);
app.use("/api/follow", followRouter);
app.use("/api/feed", feedRouter);
app.use("/api/comment", commentRouter);
app.use("/api/like", likeRouter);
app.use("/api/bookmark", bookmarkRouter);

app.listen(port, () => {
    console.log(`Server running on ${port}`);
});
