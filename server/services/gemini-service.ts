import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";
import fs from "fs/promises";
import { CsvEntry, VisionResponse } from "@shared/schema";
import { loadImage, getImageMetadata } from "../utils/file-utils";

// Initialize Gemini client
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error(
    "Missing Gemini API key. Please set the GEMINI_API_KEY environment variable.",
  );
}
const genAI = new GoogleGenerativeAI(apiKey || "");

// Get the model
const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
  generationConfig: {
    maxOutputTokens: 500,
  },
});

/**
 * Helper function to convert image buffer to base64
 */
function bufferToGenerativePart(buffer: Buffer, mimeType = "image/jpeg") {
  return {
    inlineData: {
      data: buffer.toString("base64"),
      mimeType,
    },
  };
}

/**
 * Analyze an image using Google's Gemini Vision API
 */
export async function analyzeImage(
  imageBuffer: Buffer,
  humanDescription: string,
): Promise<string> {
  try {
    // Convert image buffer to inline data format expected by Gemini
    const imagePart = bufferToGenerativePart(imageBuffer);

    // Call Gemini API
    const result = await model.generateContent([
      `Solve the mathematical problem given to you in the image. And give only the final output answer. And check if the human description is matching with the answer generated. If it matches then say "Test case Passed" and if its doesn't then say "Test case Failed".
      Human description: "${humanDescription}"
      `,
      imagePart,
    ]);

    const response = await result.response;
    return response.text() || "No analysis generated";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error(
      `Gemini API error: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Process a batch of images
 */
export async function analyzeBatchImages(
  images: CsvEntry[],
): Promise<CsvEntry[]> {
  const results: CsvEntry[] = [];

  for (let i = 0; i < images.length; i++) {
    const image = images[i];

    try {
      // Load the image
      const imageBuffer = await loadImage(image.imagePath);

      if (!imageBuffer) {
        results.push({
          ...image,
          error: "Image not found or could not be loaded",
          processedAt: new Date().toISOString(),
        });
        continue;
      }

      // Get image metadata
      const metadata = await getImageMetadata(image.imagePath, imageBuffer);

      // Analyze the image
      const analysis = await analyzeImage(imageBuffer, image.humanDescription);

      // Add result
      results.push({
        ...image,
        aiDescription: analysis,
        processedAt: new Date().toISOString(),
        fileSize: metadata.size,
        dimensions: metadata.dimensions,
        format: metadata.format,
      });
    } catch (error) {
      console.error(`Error processing image ${image.filename}:`, error);

      results.push({
        ...image,
        error:
          error instanceof Error
            ? error.message
            : "Unknown error during processing",
        processedAt: new Date().toISOString(),
      });
    }
  }

  return results;
}

