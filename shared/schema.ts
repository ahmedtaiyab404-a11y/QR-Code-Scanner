import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const scans = pgTable("scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'qr' | 'barcode'
  content: text("content").notNull(),
  format: text("format"), // QR_CODE, CODE_128, etc.
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const generations = pgTable("generations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: text("content").notNull(),
  type: text("type").notNull(), // 'text' | 'url'
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertScanSchema = createInsertSchema(scans).pick({
  type: true,
  content: true,
  format: true,
});

export const insertGenerationSchema = createInsertSchema(generations).pick({
  content: true,
  type: true,
});

export type InsertScan = z.infer<typeof insertScanSchema>;
export type Scan = typeof scans.$inferSelect;

export type InsertGeneration = z.infer<typeof insertGenerationSchema>;
export type Generation = typeof generations.$inferSelect;
