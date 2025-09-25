import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import multer from "multer";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { checkAuth } from "./middlewares/auth.js";
import { allowMethod } from "./middlewares/method.js";

const app = express();
// Cho phép tất cả domain
app.use(cors());
const upload = multer({ storage: multer.memoryStorage() });

// === CONFIG ===
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB
const ECOM_TOKEN = process.env.ECOM_TOKEN; 
const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME;
const REGION = process.env.AWS_REGION || "us-east-1";
const CLOUDFRONT = process.env.CLOUDFRONT_HOSTING;

// AWS S3 client
const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// === ROUTE UPLOAD ===
app.post(
  "/upload",
  allowMethod("POST"),
  checkAuth(ECOM_TOKEN),
  upload.single("file"),
  async (req, res) => {
    try {
      const file = req.file;

      if (!file) {
        return res.status(400).json({ status: "error", message: "No file uploaded" });
      }

      if (!file.mimetype.startsWith("image/")) {
        return res.status(400).json({
          status: "error",
          message: "Only image files are allowed",
        });
      }

      if (file.size > MAX_FILE_SIZE) {
        return res.status(400).json({
          status: "error",
          message: "File too large. Maximum size is 25MB",
        });
      }

      const key = `media/${file.originalname}`;
      const params = {
        Bucket: BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      };

      await s3.send(new PutObjectCommand(params));

      const fileUrl = `https://${CLOUDFRONT}/${key}`;
      
      res.json({
        status: "success",
        message: "Upload successful",
        filename: file.originalname,
        url: fileUrl,
      });
    } catch (err) {
      console.error("Upload error:", err);
      res.status(500).json({ status: "error", message: "Upload failed" });
    }
  }
);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server chạy ở http://localhost:${PORT}`);
});
