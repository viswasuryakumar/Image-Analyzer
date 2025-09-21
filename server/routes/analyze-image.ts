import { Router } from "express";
import { analyzeImage as analyzeWithGemini } from "../services/gemini-service";
import { analyzeImage as analyzeWithChatGPT } from "../services/openai-service";
import { loadImage } from "../utils/file-utils";

const router = Router();

router.post("/", async (req, res) => {
  try {
    const { imagePath, filename, humanDescription, model = "gemini" } = req.body;

    if (!imagePath || !filename || !humanDescription) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Load the image file
    const imageBuffer = await loadImage(imagePath);
    
    if (!imageBuffer) {
      return res.status(400).json({ error: "Failed to load image" });
    }

    let analysis = "";
    let error = null;

    try {
      if (model === "both") {
        // Run both models in parallel
        const [geminiResult, chatgptResult] = await Promise.all([
          analyzeWithGemini(imageBuffer, humanDescription),
          analyzeWithChatGPT(imageBuffer, humanDescription)
        ]);
        analysis = `Gemini: ${geminiResult}\n\nChatGPT: ${chatgptResult}`;
      } else if (model === "chatgpt") {
        analysis = await analyzeWithChatGPT(imageBuffer, humanDescription);
      } else {
        // Default to Gemini
        analysis = await analyzeWithGemini(imageBuffer, humanDescription);
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to analyze image";
      console.error("Error analyzing image:", err);
    }

    res.json({
      analysis,
      error,
      processedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error processing request:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
});

export default router; 