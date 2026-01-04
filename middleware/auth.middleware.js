import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export const AuthMiddleware = async (req, res, next) => {
  const JWT_SECRET = process.env.JWT_SECRET;

  try {
    const headers = req.headers.authorization;

    if (!headers) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = headers.split("Bearer ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const currentUser = await prisma.user.findUnique({
      where: {
        id: decoded.id,
      },
    });

    req.user = {
      id: currentUser.id,
      fullname: currentUser.fullname,
      username: currentUser.username,
      email: currentUser.email,
      image: currentUser.image,
      bio: currentUser.bio,
    };

    next();
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
