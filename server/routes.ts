import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertScanSchema, insertGenerationSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Scan endpoints
  app.post("/api/scans", async (req, res) => {
    try {
      const validatedData = insertScanSchema.parse(req.body);
      const scan = await storage.addScan(validatedData);
      res.json(scan);
    } catch (error) {
      res.status(400).json({ message: "Invalid scan data" });
    }
  });

  app.get("/api/scans", async (req, res) => {
    try {
      const scans = await storage.getScans();
      res.json(scans);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch scans" });
    }
  });

  app.delete("/api/scans", async (req, res) => {
    try {
      await storage.clearScans();
      res.json({ message: "Scans cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear scans" });
    }
  });

  // Generation endpoints
  app.post("/api/generations", async (req, res) => {
    try {
      const validatedData = insertGenerationSchema.parse(req.body);
      const generation = await storage.addGeneration(validatedData);
      res.json(generation);
    } catch (error) {
      res.status(400).json({ message: "Invalid generation data" });
    }
  });

  app.get("/api/generations", async (req, res) => {
    try {
      const generations = await storage.getGenerations();
      res.json(generations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch generations" });
    }
  });

  app.delete("/api/generations", async (req, res) => {
    try {
      await storage.clearGenerations();
      res.json({ message: "Generations cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear generations" });
    }
  });

  // Combined history endpoint
  app.get("/api/history", async (req, res) => {
    try {
      const history = await storage.getHistory();
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  app.delete("/api/history", async (req, res) => {
    try {
      await storage.clearHistory();
      res.json({ message: "History cleared" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear history" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
