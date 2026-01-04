import { v2 as cloudinary } from "cloudinary";
import "dotenv/config";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME || "my_cloud",
  api_key: process.env.CLOUD_KEY || "my_key",
  api_secret: process.env.CLOUD_PASSWORD || "my_secret",
});

export default cloudinary;
