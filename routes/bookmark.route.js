import express from "express";
import { AuthMiddleware } from "../middleware/auth.middleware.js";
import {
    toggleSavedFed,
    checkSavedFeed,
} from "../controllers/bookmark.controller.js";

const bookmarkRouter = express.Router();

bookmarkRouter.post("/:postId", AuthMiddleware, toggleSavedFed);
bookmarkRouter.get("/:postId", AuthMiddleware, checkSavedFeed);

export default bookmarkRouter;
