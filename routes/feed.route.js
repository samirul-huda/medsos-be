import express from "express";
import { AuthMiddleware } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import {
  createFeed,
  readAllFeeds,
  detailFeed,
  deleteFeed,
} from "../controllers/feed.controller.js";

const feedRouter = express.Router();

feedRouter.post("/", AuthMiddleware, upload.single("image"), createFeed);
feedRouter.get("/", AuthMiddleware, readAllFeeds);
feedRouter.get("/:id", AuthMiddleware, detailFeed);
feedRouter.delete("/:id", AuthMiddleware, deleteFeed);

export default feedRouter;
