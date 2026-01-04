import { prisma } from "../lib/prisma.js";
import cloudinary from "../utils/cloudinary.js";

export const createFeed = async (req, res) => {
    try {
        const { caption } = req.body;
        const currentUserId = req.user.id;

        // validation
        if (!caption) {
            return res.status(400).json({
                message: "Caption is required",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Image is required",
            });
        }

        // upload new image with buffer multer
        const fileStr = `data:${
            req.file.mimetype
        };base64,${req.file.buffer.toString("base64")}`;

        const uploadResponse = await cloudinary.uploader.upload(fileStr, {
            folder: "feeds",
            transformation: [
                {
                    aspect_ratio: "4:5",
                    crop: "fill",
                    gravity: "auto",
                },
                {
                    quality: "auto",
                    fetch_format: "auto",
                },
            ],
        });

        // create new post feed
        const newFeed = await prisma.post.create({
            data: {
                caption,
                image: uploadResponse.secure_url,
                imageId: uploadResponse.public_id,
                userId: currentUserId,
            },
        });

        // update data user
        await prisma.user.update({
            where: {
                id: Number(currentUserId),
            },
            data: {
                postCount: { increment: 1 },
            },
        });

        // respons
        return res.status(201).json({
            message: "Feed successful created",
            data: newFeed,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};

export const readAllFeeds = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const followings = await prisma.follow.findMany({
            where: {
                followerId: Number(currentUserId),
            },
            select: {
                followingId: true,
            },
        });

        const followingIds = followings.map((follow) => follow.followingId);

        // query request
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 3;
        const skip = (page - 1) * limit;

        const totalFeed = await prisma.post.count({
            where: {
                userId: { in: [...followingIds, currentUserId] },
            },
        });

        const posts = await prisma.post.findMany({
            where: {
                userId: { in: [...followingIds, currentUserId] },
            },
            include: {
                user: {
                    select: {
                        id: true,
                        fullname: true,
                        username: true,
                        image: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            skip: skip,
            take: limit,
        });

        const totalPages = Math.ceil(totalFeed / limit);

        res.status(200).json({
            page,
            limit,
            totalPages,
            totalFeed,
            data: posts,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const detailFeed = async (req, res) => {
    const { id } = req.params;

    try {
        const post = await prisma.post.findUnique({
            where: {
                id: Number(id),
            },
            include: {
                user: {
                    select: {
                        id: true,
                        fullname: true,
                        username: true,
                        image: true,
                    },
                },
                comments: {
                    select: {
                        content: true,
                        createdAt: true,
                        user: {
                            select: {
                                id: true,
                                fullname: true,
                                username: true,
                                image: true,
                            },
                        },
                    },
                    orderBy: { createdAt: "desc" },
                },
            },
        });

        if (!post) {
            return res.status(404).json({
                message: "Feed not found",
            });
        }

        return res.status(200).json({
            message: "Get detail feed",
            data: post,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const deleteFeed = async (req, res) => {
    const { id } = req.params;

    try {
        const postData = await prisma.post.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!postData) {
            return res.status(404).json({
                message: "Feed not found",
            });
        }

        if (postData.userId !== req.user.id) {
            return res.status(403).json({
                message: "You are not authorized to delete this feed",
            });
        }

        if (postData.imageId) {
            await cloudinary.uploader.destroy(postData.imageId);
        }

        await prisma.post.delete({
            where: {
                id: Number(id),
            },
        });

        await prisma.user.update({
            where: {
                id: Number(req.user.id),
            },
            data: {
                postCount: { decrement: 1 },
            },
        });

        return res.status(200).json({
            message: "Feed deleted successfully",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};
