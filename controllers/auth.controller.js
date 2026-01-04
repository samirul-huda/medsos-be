import * as z from "zod";
import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const RegisterUser = async (req, res) => {
  try {
    // validation
    const userSchema = z.object({
      fullname: z
        .string()
        .min(6, "Fullname must be at least 6 characters long"),
      username: z
        .string()
        .min(6, "Username must be at least 6 characters long"),
      email: z.email("Invalid email address"),
      password: z
        .string()
        .min(8, "Password must be at least 8 characters long"),
    });

    const validated = userSchema.parse(req.body);

    // check email or password exist
    const emailExisting = await prisma.user.findUnique({
      where: {
        email: validated.email,
      },
    });

    if (emailExisting) {
      return res.status(400).json({ message: "Email already exist" });
    }

    const usernameExisting = await prisma.user.findUnique({
      where: {
        username: validated.username,
      },
    });

    if (usernameExisting) {
      return res.status(400).json({ message: "Username already exist" });
    }

    // encrypt password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(validated.password, salt);

    // insert database
    const newUser = await prisma.user.create({
      data: {
        fullname: validated.fullname,
        username: validated.username,
        email: validated.email,
        password: hashedPassword,
      },
    });

    const jwtSecret = process.env.JWT_SECRET;

    const token = jwt.sign({ id: newUser.id }, jwtSecret, {
      expiresIn: "6d",
    });

    return res.status(201).json({
      message: "User registered successfully",
      data: {
        id: newUser.id,
        fullname: newUser.fullname,
        username: newUser.username,
        email: newUser.email,
        image: newUser.image,
        bio: newUser.bio,
      },
      token,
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

export const LoginUser = async (req, res) => {
  try {
    // validation
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (!existingUser) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }
    // compare password
    const isPasswordValid = bcrypt.compareSync(password, existingUser.password);
    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    // sign jwt
    const jwtSecret = process.env.JWT_SECRET;

    const token = jwt.sign({ id: existingUser.id }, jwtSecret, {
      expiresIn: "6d",
    });

    // res success
    return res.status(201).json({
      message: "User logged in successfully",
      data: {
        id: existingUser.id,
        fullname: existingUser.fullname,
        username: existingUser.username,
        email: existingUser.email,
        image: existingUser.image,
        bio: existingUser.bio,
      },
      token,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const GetUser = async (req, res) => {
  res.status(200).json({
    message: "User fetched successfully",
    data: req.user,
  });
};
