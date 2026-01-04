import { prisma } from "../lib/prisma.js";

export const likeFeedUser = async (req, res) => {
    const { postId } = req.params;
    const currentUserId = req.user.id;

    try {
        // validation
        const postData = await prisma.post.findUnique({
            where: {
                id: Number(postId),
            },
        });

        if (!postData) {
            return res.status(404).json({
                message: "Post/Feed not found",
            });
        }

        // if user has been liked the feed
        const checkLike = await prisma.likes.findUnique({
            where: {
                userId_postId: {
                    userId: currentUserId,
                    postId: Number(postId),
                },
            },
        });

        if (checkLike) {
            await prisma.likes.delete({
                where: {
                    userId_postId: {
                        userId: currentUserId,
                        postId: Number(postId),
                    },
                },
            });

            await prisma.post.update({
                where: {
                    id: Number(postId),
                },
                data: {
                    likeCount: { decrement: 1 },
                },
            });

            return res.status(200).json({
                message: "UnLike success",
            });
        }

        // insert data like
        const newLike = await prisma.likes.create({
            data: {
                userId: currentUserId,
                postId: Number(postId),
            },
        });

        await prisma.post.update({
            where: {
                id: Number(postId),
            },
            data: {
                likeCount: { increment: 1 },
            },
        });

        return res.status(201).json({
            message: "Like success",
            data: newLike,
        });
    } catch (error) {
        console.error(error);
        return res.statu(500).json({
            message: "Internal Server Error",
        });
    }
};

export const checkLikeUser = async (req, res) => {
    const { postId } = req.params;
    const currentUserId = req.user.id;

    try {
        // validation
        const postData = await prisma.post.findUnique({
            where: {
                id: Number(postId),
            },
        });
        if (!postData) {
            return res.status(404).json({
                message: "Post/Feed not found",
            });
        }

        const checkLike = await prisma.likes.findUnique({
            where: {
                userId_postId: {
                    userId: currentUserId,
                    postId: Number(postId),
                },
            },
        });

        if (checkLike) {
            return res.status(200).json({
                data: true,
            });
        }

        return res.status(200).json({
            data: false,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error",
        });
    }
};
