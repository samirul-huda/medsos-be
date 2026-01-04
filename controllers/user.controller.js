import { prisma } from "../lib/prisma.js";
import * as z from "zod";
import cloudinary from "../utils/cloudinary.js";

export const getUserByUsername = async (req, res) => {
    const { username } = req.params;

    try {
        const user = await prisma.user.findUnique({
            where: { username },
            omit: {
                password: true,
                ImageId: true,
            },
            include: {
                posts: {
                    omit: {
                        userId: true,
                        imageId: true,
                    },
                },
                bookmarks: {
                    include: {
                        post: {
                            omit: {
                                userId: true,
                                imageId: true,
                            },
                        },
                    },
                },
            },
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            message: "User fetched successfully",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

export const getSearchUser = async (req, res) => {
    const { username } = req.query;

    if (!username) {
        return res
            .status(400)
            .json({ message: "Username query parameter is required" });
    }

    const user = await prisma.user.findMany({
        where: {
            username: { contains: username, mode: "insensitive" },
        },
        select: {
            id: true,
            fullname: true,
            username: true,
            image: true,
        },
    });

    if (user.length === 0) {
        return res.status(404).json({ message: "No users found" });
    }

    res.json({ message: "Users found", data: user });
};

export const updateUser = async (req, res) => {
    try {
        // validation input
        const userSchema = z.object({
            fullname: z
                .string()
                .min(6, "Fullname must be at least 6 characters long"),
            username: z
                .string()
                .min(6, "Username must be at least 6 characters long"),
            bio: z.string().max(200, "Bio must be at most 200 characters long"),
        });

        const validated = userSchema.parse(req.body);

        // validation untuk username
        const existingUser = await prisma.user.findUnique({
            where: { username: validated.username },
        });

        if (existingUser) {
            return res.status(400).json({ message: "Username already exist" });
        }

        // update user
        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                fullname: validated.fullname,
                username: validated.username,
                bio: validated.bio,
            },
            omit: { password: true, ImageId: true },
        });

        // response
        return res.status(200).json({
            message: "User updated successfully",
            data: updatedUser,
        });
    } catch (err) {
        if (err instanceof Error && "issues" in err) {
            // zod
            const errors = err.issues.map((i) => i.message);
            return res.status(400).json({
                message: errors,
            });
        }

        // express
        console.error(err);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const updateAvatar = async (req, res) => {
    try {
        // validation file
        if (!req.file) {
            return res.status(400).json({ message: "Image file is required" });
        }

        // get current user
        const currentUser = await prisma.user.findUnique({
            where: {
                id: req.user.id,
            },
        });

        // delete old image
        if (currentUser.ImageId) {
            await cloudinary.uploader.destroy(currentUser.ImageId);
        }

        // upload new image with buffer multer
        const fileStr = `data:${
            req.file.mimetype
        };base64,${req.file.buffer.toString("base64")}`;
        const uploadResponse = await cloudinary.uploader.upload(fileStr, {
            folder: "avatars",
            transformation: [
                {
                    width: 300,
                    height: 300,
                },
            ],
        });

        // update user image & imageId
        const updatedUser = await prisma.user.update({
            where: {
                id: req.user.id,
            },
            data: {
                image: uploadResponse.secure_url,
                ImageId: uploadResponse.public_id,
            },
            omit: { password: true },
        });

        // response
        return res.status(201).json({
            message: "Avatar updated successfully",
            data: updatedUser,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: "Internal server error",
        });
    }
};
