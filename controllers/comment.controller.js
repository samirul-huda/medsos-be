import { prisma } from "../lib/prisma.js";
export const createComment = async (req, res) => {
    try {
        const currentUserId = req.user.id;

        const { postId, content } = req.body;

        // validation 1
        if (!postId || !content) {
            return res.status(400).json({
                message: "postId and content are required",
            });
        }

        // validation 2
        const postData = await prisma.post.findUnique({
            where: {
                id: Number(postId),
            },
        });

        if (!postData) {
            return res.status(404).json({
                message: "Feed not found",
            });
        }

        // insert data
        const newComment = await prisma.comment.create({
            data: {
                userId: Number(currentUserId),
                postId: Number(postId),
                content,
            },
        });

        // update comment count
        await prisma.post.update({
            where: {
                id: Number(postId),
            },
            data: {
                commentCount: { increment: 1 },
            },
        });

        return res.status(201).json({
            message: "Comment create successfull",
            data: newComment,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const deleteComment = async (req, res) => {
    const { id } = req.params;
    const currentUserId = req.user.id;

    try {
        const comment = await prisma.comment.findUnique({
            where: {
                id: Number(id),
            },
        });

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found",
            });
        }

        if (comment.userId !== Number(currentUserId)) {
            return res.status(403).json({
                message: "You are not authorized to delete this comment",
            });
        }

        await prisma.comment.delete({
            where: {
                id: Number(id),
            },
        });

        await prisma.post.update({
            where: {
                id: Number(comment.postId),
            },
            data: {
                commentCount: { decrement: 1 },
            },
        });

        return res.status(200).json({
            message: "Comment deleted successfully",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};
