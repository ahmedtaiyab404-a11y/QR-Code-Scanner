import { type Scan, type InsertScan, type Generation, type InsertGeneration } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Scan operations
  addScan(scan: InsertScan): Promise<Scan>;
  getScans(): Promise<Scan[]>;
  clearScans(): Promise<void>;
  
  // Generation operations
  addGeneration(generation: InsertGeneration): Promise<Generation>;
  getGenerations(): Promise<Generation[]>;
  clearGenerations(): Promise<void>;
  
  // Combined history
  getHistory(): Promise<(Scan | Generation)[]>;
  clearHistory(): Promise<void>;
}

export class MemStorage implements IStorage {
  private scans: Map<string, Scan>;
  private generations: Map<string, Generation>;
  private readonly MAX_ITEMS = 50;

  constructor() {
    this.scans = new Map();
    this.generations = new Map();
  }

  async addScan(insertScan: InsertScan): Promise<Scan> {
    const id = randomUUID();
    const scan: Scan = {
      ...insertScan,
      id,
      timestamp: new Date(),
      format: insertScan.format || null,
    };
    
    this.scans.set(id, scan);
    
    // Keep only last 50 items
    if (this.scans.size > this.MAX_ITEMS) {
      const sortedEntries = Array.from(this.scans.entries())
        .sort((a, b) => b[1].timestamp.getTime() - a[1].timestamp.getTime());
      
      this.scans.clear();
      sortedEntries.slice(0, this.MAX_ITEMS).forEach(([key, value]) => {
        this.scans.set(key, value);
      });
    }
    
    return scan;
  }

  async getScans(): Promise<Scan[]> {
    return Array.from(this.scans.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async clearScans(): Promise<void> {
    this.scans.clear();
  }

  async addGeneration(insertGeneration: InsertGeneration): Promise<Generation> {
    const id = randomUUID();
    const generation: Generation = {
      ...insertGeneration,
      id,
      timestamp: new Date(),
    };
    
    this.generations.set(id, generation);
    
    // Keep only last 50 items
    if (this.generations.size > this.MAX_ITEMS) {
      const sortedEntries = Array.from(this.generations.entries())
        .sort((a, b) => b[1].timestamp.getTime() - a[1].timestamp.getTime());
      
      this.generations.clear();
      sortedEntries.slice(0, this.MAX_ITEMS).forEach(([key, value]) => {
        this.generations.set(key, value);
      });
    }
    
    return generation;
  }

  async getGenerations(): Promise<Generation[]> {
    return Array.from(this.generations.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async clearGenerations(): Promise<void> {
    this.generations.clear();
  }

  async getHistory(): Promise<(Scan | Generation)[]> {
    const scans = await this.getScans();
    const generations = await this.getGenerations();
    
    const combined = [
      ...scans.map(s => ({ ...s, itemType: 'scan' as const })),
      ...generations.map(g => ({ ...g, itemType: 'generation' as const }))
    ];
    
    return combined
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, this.MAX_ITEMS);
  }

  async clearHistory(): Promise<void> {
    this.scans.clear();
    this.generations.clear();
  }
}

export const storage = new MemStorage();
