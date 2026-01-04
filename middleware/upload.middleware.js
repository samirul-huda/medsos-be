import multer from "multer";
import path from "path";

// penyimpnanan sementara di memory
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext !== ".png" && ext !== ".jpg" && ext !== ".jpeg") {
    return cb(new Error("Only images are allowed (png, jpg, jpeg)"));
  }
  cb(null, true);
};

const upload = multer({ storage, fileFilter });

export default upload;
