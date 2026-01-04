import { prisma } from "../lib/prisma.js";

export const toggleSavedFed = async (req, res) => {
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
            return res.status(404).json({ message: "Post not found" });
        }

        const checkUserBookmark = await prisma.bookmark.findUnique({
            where: {
                userId_postId: {
                    userId: currentUserId,
                    postId: Number(postId),
                },
            },
        });

        if (checkUserBookmark) {
            // if bookmark exists, remove it
            await prisma.bookmark.delete({
                where: {
                    userId_postId: {
                        userId: currentUserId,
                        postId: Number(postId),
                    },
                },
            });

            return res
                .status(200)
                .json({ message: "Bookmark removed successfully" });
        } else {
            // if bookmark doesn't exist, create it
            const newBookmark = await prisma.bookmark.create({
                data: {
                    userId: currentUserId,
                    postId: Number(postId),
                },
            });

            return res.status(200).json({
                message: "Bookmark added successfully",
                data: newBookmark,
            });
        }
    } catch (error) {
        console.error("Error toggling saved feed:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

export const checkSavedFeed = async (req, res) => {
    try {
        const { postId } = req.params;
        const currentUserId = req.user.id;

        const checkSaved = await prisma.bookmark.findUnique({
            where: {
                userId_postId: {
                    userId: currentUserId,
                    postId: Number(postId),
                },
            },
        });

        if (checkSaved) {
            return res.status(200).json({ data: true });
        } else {
            return res.status(200).json({ data: false });
        }
    } catch (error) {
        console.error("Error checking saved feed:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};
