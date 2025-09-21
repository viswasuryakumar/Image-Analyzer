import { users, type User, type InsertUser, CsvEntry, VisionResponse } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // CSV and image processing methods
  saveImageAnalysis(filename: string, analysis: VisionResponse): Promise<void>;
  getImageAnalysis(filename: string): Promise<VisionResponse | undefined>;
  getCsvEntries(): Promise<CsvEntry[]>;
  saveCsvEntries(entries: CsvEntry[]): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private imageAnalyses: Map<string, VisionResponse>;
  private csvEntries: CsvEntry[];
  currentId: number;

  constructor() {
    this.users = new Map();
    this.imageAnalyses = new Map();
    this.csvEntries = [];
    this.currentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async saveImageAnalysis(filename: string, analysis: VisionResponse): Promise<void> {
    this.imageAnalyses.set(filename, analysis);
  }

  async getImageAnalysis(filename: string): Promise<VisionResponse | undefined> {
    return this.imageAnalyses.get(filename);
  }

  async getCsvEntries(): Promise<CsvEntry[]> {
    return [...this.csvEntries];
  }

  async saveCsvEntries(entries: CsvEntry[]): Promise<void> {
    this.csvEntries = [...entries];
  }
}

export const storage = new MemStorage();
