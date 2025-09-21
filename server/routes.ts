import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { analyzeImage, analyzeBatchImages } from "./services/gemini-service";
import { getImageMetadata, loadImage } from "./utils/file-utils";
import { CsvEntry, VisionResponse, BatchStatus } from "@shared/schema";

// Configure temp upload directory
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "..", "temp-uploads");

// Create the uploads directory if it doesn't exist
try {
  await fs.mkdir(uploadsDir, { recursive: true });
} catch (err) {
  console.error("Error creating uploads directory:", err);
}

// Configure multer for file uploads
const upload = multer({ 
  dest: uploadsDir,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Batch processing state
let batchStatus: BatchStatus = {
  totalImages: 0,
  processedImages: 0,
  status: "idle",
};

// Processed entries from batch
let processedBatchEntries: CsvEntry[] = [];

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve images
  app.get("/api/image", async (req, res) => {
    try {
      const imagePath = req.query.path as string;
      
      if (!imagePath) {
        return res.status(400).json({ message: "Image path is required" });
      }
      
      const imageBuffer = await loadImage(imagePath);
      
      if (!imageBuffer) {
        return res.status(404).json({ message: "Image not found" });
      }
      
      // Determine content type based on file extension
      const ext = path.extname(imagePath).toLowerCase();
      let contentType = "image/jpeg"; // default
      
      if (ext === ".png") contentType = "image/png";
      else if (ext === ".gif") contentType = "image/gif";
      else if (ext === ".webp") contentType = "image/webp";
      
      res.setHeader("Content-Type", contentType);
      res.send(imageBuffer);
      
    } catch (error) {
      console.error("Error serving image:", error);
      res.status(500).json({ 
        message: "Error serving image", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Analyze a single image
  app.post("/api/analyze-image", async (req, res) => {
    try {
      const { imagePath, filename, humanDescription } = req.body;
      
      if (!imagePath || !filename) {
        return res.status(400).json({ message: "Image path and filename are required" });
      }
      
      // Load the image
      const imageBuffer = await loadImage(imagePath);
      
      if (!imageBuffer) {
        return res.status(404).json({ message: "Image not found" });
      }
      
      // Get image metadata
      const metadata = await getImageMetadata(imagePath, imageBuffer);
      
      // Call Gemini Vision API
      const analysis = await analyzeImage(imageBuffer, humanDescription);
      
      res.json({
        filename,
        imagePath,
        analysis,
        metadata,
        processedAt: new Date().toISOString(),
      });
      
    } catch (error) {
      console.error("Error analyzing image:", error);
      res.status(500).json({ 
        message: "Error analyzing image", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Start batch processing
  app.post("/api/batch-analyze", async (req, res) => {
    try {
      const { images } = req.body;
      
      if (!images || !Array.isArray(images) || images.length === 0) {
        return res.status(400).json({ message: "No images provided for batch processing" });
      }
      
      // Reset batch status
      batchStatus = {
        totalImages: images.length,
        processedImages: 0,
        status: "processing",
        estimatedTimeRemaining: images.length * 3, // Rough estimate of 3 seconds per image
      };
      
      // Reset processed entries
      processedBatchEntries = [];
      
      // Start batch processing in the background
      analyzeBatchImages(images).then(results => {
        processedBatchEntries = results;
        batchStatus.status = "completed";
        batchStatus.processedImages = results.length;
        batchStatus.estimatedTimeRemaining = 0;
      }).catch(error => {
        console.error("Batch processing error:", error);
        batchStatus.status = "error";
        batchStatus.error = error instanceof Error ? error.message : "Unknown error during batch processing";
      });
      
      // Return immediately with initial status
      res.json({ 
        message: "Batch processing started", 
        status: batchStatus 
      });
      
    } catch (error) {
      console.error("Error starting batch process:", error);
      res.status(500).json({ 
        message: "Error starting batch process", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Get batch processing status
  app.get("/api/batch-status", (req, res) => {
    res.json(batchStatus);
  });

  // Get batch processing results
  app.get("/api/batch-results", (req, res) => {
    res.json({ processedEntries: processedBatchEntries });
  });

  const httpServer = createServer(app);

  return httpServer;
}
