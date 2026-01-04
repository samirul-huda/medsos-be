import express from "express";
import { AuthMiddleware } from "../middleware/auth.middleware.js";
import { likeFeedUser, checkLikeUser } from "../controllers/like.controller.js";

const likeRouter = express.Router();

likeRouter.post("/:postId", AuthMiddleware, likeFeedUser);
likeRouter.get("/:postId", AuthMiddleware, checkLikeUser);

export default likeRouter;
