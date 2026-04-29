import dotenv from "dotenv";
import path from "path";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3001"),
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  uploadDir: path.resolve(process.env.UPLOAD_DIR || "./uploads"),
  outputDir: path.resolve(process.env.OUTPUT_DIR || "./outputs"),
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || "2147483648"), // 2GB
  aiServiceUrl: process.env.AI_SERVICE_URL || "http://localhost:8000",
  openrouterApiKey: process.env.OPENROUTER_API_KEY || "",
  openrouterModel: process.env.OPENROUTER_MODEL || "anthropic/claude-sonnet-4",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
};
