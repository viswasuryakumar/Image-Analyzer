import OpenAI from "openai";
import fs from "fs/promises";
import { CsvEntry, VisionResponse } from "@shared/schema";
import { loadImage, getImageMetadata } from "../utils/file-utils";

// Initialize OpenAI client
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "" 
});

/**
 * Analyze an image using OpenAI's Vision API
 */
export async function analyzeImage(
  imageBuffer: Buffer,
  humanDescription: string
): Promise<string> {
  try {
    // Convert image buffer to base64
    const base64Image = imageBuffer.toString("base64");

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Solve the mathematical problem given to you in the image. And give only the final output answer.  if the human description is matching with the answer generated, then say "Test case Passed" else say "Test case Failed"`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Solve the given mathematical Problem and just give the only the answer. Human description: "${humanDescription}", if generated answer matches with human description say "Test case Passed" else say "Test case Failed".`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ],
      max_tokens: 500,
    });

    return response.choices[0].message.content || "No analysis generated";
  } catch (error) {
    console.error("Error calling OpenAI API:", error);
    throw new Error(`OpenAI API error: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

/**
 * Process a batch of images
 */
export async function analyzeBatchImages(images: CsvEntry[]): Promise<CsvEntry[]> {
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
        error: error instanceof Error ? error.message : "Unknown error during processing",
        processedAt: new Date().toISOString(),
      });
    }
  }
  
  return results;
}
