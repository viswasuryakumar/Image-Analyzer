import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

/**
 * Load an image from a path (absolute or relative)
 */
export async function loadImage(imagePath: string): Promise<Buffer | null> {
  try {
    // Try loading as absolute path first
    try {
      return await fs.readFile(imagePath);
    } catch (err) {
      // If that fails, try as relative path
      const __dirname = path.dirname(fileURLToPath(import.meta.url));
      const basePaths = [
        path.join(__dirname, "..", ".."), // Project root
        path.join(__dirname, "..", "..", "public"), // Public dir
        path.join(__dirname, "..", "..", "client", "public"), // Client public dir
      ];
      
      for (const basePath of basePaths) {
        try {
          return await fs.readFile(path.join(basePath, imagePath));
        } catch (err) {
          // Try next base path
        }
      }
      
      // If we get here, all attempts failed
      return null;
    }
  } catch (error) {
    console.error("Error loading image:", error);
    return null;
  }
}

/**
 * Extract image metadata
 */
export async function getImageMetadata(
  imagePath: string, 
  imageBuffer: Buffer
): Promise<{ size: number; dimensions: string; format: string }> {
  // Basic metadata we can get without additional libraries
  const size = imageBuffer.length;
  let dimensions = "Unknown";
  let format = path.extname(imagePath).replace(".", "").toUpperCase();
  
  if (!format) {
    // Try to determine format from buffer signature
    if (imageBuffer[0] === 0xFF && imageBuffer[1] === 0xD8) {
      format = "JPEG";
    } else if (
      imageBuffer[0] === 0x89 && 
      imageBuffer[1] === 0x50 && 
      imageBuffer[2] === 0x4E && 
      imageBuffer[3] === 0x47
    ) {
      format = "PNG";
    } else if (
      imageBuffer[0] === 0x47 && 
      imageBuffer[1] === 0x49 && 
      imageBuffer[2] === 0x46
    ) {
      format = "GIF";
    } else {
      format = "Unknown";
    }
  }
  
  // For a production app, we would use a library like 'image-size'
  // Here we'll just return the basics
  return {
    size,
    dimensions,
    format,
  };
}
