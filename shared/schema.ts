import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// CSV entry schema for frontend validation
export const csvEntrySchema = z.object({
  id: z.string().optional(),
  imagePath: z.string().min(1, "Image path is required"),
  filename: z.string().min(1, "Filename is required"),
  humanDescription: z.string().min(1, "Human description is required"),
  aiDescription: z.string().optional(),
  processedAt: z.string().optional(),
  error: z.string().optional(),
  fileSize: z.number().optional(),
  dimensions: z.string().optional(),
  format: z.string().optional(),
});

export type CsvEntry = z.infer<typeof csvEntrySchema>;

// Vision API response schema
export const visionResponseSchema = z.object({
  analysis: z.string(),
  culturalContext: z.string().optional(),
  confidence: z.number().optional(),
});

export type VisionResponse = z.infer<typeof visionResponseSchema>;

// Batch processing status
export const batchStatusSchema = z.object({
  totalImages: z.number(),
  processedImages: z.number(),
  status: z.enum(["idle", "processing", "completed", "error"]),
  estimatedTimeRemaining: z.number().optional(),
  error: z.string().optional(),
});

export type BatchStatus = z.infer<typeof batchStatusSchema>;
