import { prisma } from "../lib/prisma.js";

export const followUserAccount = async (req, res) => {
    try {
        const currentUserId = Number(req.user.id);
        const followUserId = Number(req.body.followUserId);

        if (currentUserId === followUserId) {
            return res
                .status(400)
                .json({ message: "You cannot follow yourself" });
        }

        const userToFollow = await prisma.user.findUnique({
            where: { id: followUserId },
        });

        if (!userToFollow) {
            return res.status(404).json({ message: "User not found" });
        }

        const isFollowUser = await prisma.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId: currentUserId,
                    followingId: followUserId,
                },
            },
        });

        if (isFollowUser) {
            return res
                .status(400)
                .json({ message: "You already follow this user" });
        }

        const follow = await prisma.follow.create({
            data: {
                followerId: currentUserId,
                followingId: followUserId,
            },
        });

        await prisma.user.update({
            where: { id: currentUserId },
            data: { followingCount: { increment: 1 } },
        });

        await prisma.user.update({
            where: { id: followUserId },
            data: { followerCount: { increment: 1 } },
        });

        return res.status(201).json({
            message: "Successfully followed user",
            data: follow,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

export const unfollowUserAccount = async (req, res) => {
    const { unfollowUserId } = req.params;
    const currentUserId = Number(req.user.id);

    const userUnfollow = await prisma.user.findUnique({
        where: { id: Number(unfollowUserId) },
    });

    if (!userUnfollow) {
        return res.status(404).json({ message: "User not found" });
    }

    try {
        await prisma.follow.delete({
            where: {
                followerId_followingId: {
                    followerId: currentUserId,
                    followingId: Number(unfollowUserId),
                },
            },
        });

        await prisma.user.update({
            where: { id: currentUserId },
            data: { followingCount: { decrement: 1 } },
        });

        await prisma.user.update({
            where: { id: Number(unfollowUserId) },
            data: { followerCount: { decrement: 1 } },
        });

        return res.status(200).json({
            message: "Successfully unfollowed user",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

export const getLimitUser = async (req, res) => {
    try {
        const currentUserId = req.user.id;

        const followedUsers = await prisma.follow.findMany({
            where: { followerId: Number(currentUserId) },
            select: {
                followingId: true,
            },
        });

        const followedIds = followedUsers.map((follow) => follow.followingId);

        const users = await prisma.user.findMany({
            where: {
                id: {
                    notIn: [...followedIds, Number(currentUserId)],
                },
            },
            select: {
                id: true,
                image: true,
                fullname: true,
                username: true,
            },
            take: 5,
            orderBy: {
                createdAt: "desc",
            },
        });

        return res.status(200).json({
            message: "5 user suggestions retrieved successfully",
            data: users,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

export const isFollowUser = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const { followUserId } = req.params;

        const checkFollowUserId = await prisma.user.findUnique({
            where: { id: Number(followUserId) },
        });

        if (!checkFollowUserId) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const isFollowUserData = await prisma.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId: Number(currentUserId),
                    followingId: Number(followUserId),
                },
            },
        });

        if (isFollowUserData) {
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
            message: "Internal server error",
            error: error.message,
        });
    }
};
