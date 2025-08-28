import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkoutSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all exercises
  app.get("/api/exercises", async (req, res) => {
    try {
      const exercises = await storage.getExercises();
      res.json(exercises);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch exercises" });
    }
  });

  // Search exercises
  app.get("/api/exercises/search", async (req, res) => {
    try {
      const { q, category } = req.query;
      let exercises;
      
      if (category && typeof category === 'string') {
        exercises = await storage.getExercisesByCategory(category);
      } else if (q && typeof q === 'string') {
        exercises = await storage.searchExercises(q);
      } else {
        exercises = await storage.getExercises();
      }
      
      res.json(exercises);
    } catch (error) {
      res.status(500).json({ message: "Failed to search exercises" });
    }
  });

  // Get workouts for user
  app.get("/api/workouts", async (req, res) => {
    try {
      // Mock user ID for now - in real app this would come from authentication
      const userId = "mock-user-id";
      const workouts = await storage.getWorkouts(userId);
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch workouts" });
    }
  });

  // Create workout
  app.post("/api/workouts", async (req, res) => {
    try {
      const userId = "mock-user-id"; // Mock user ID
      const validatedData = insertWorkoutSchema.parse(req.body);
      
      const workout = await storage.createWorkout({ ...validatedData, userId });
      res.status(201).json(workout);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create workout" });
      }
    }
  });

  // Get workout stats
  app.get("/api/stats", async (req, res) => {
    try {
      const userId = "mock-user-id";
      const stats = await storage.getWorkoutStats(userId);
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get workouts by date range for calendar
  app.get("/api/workouts/calendar", async (req, res) => {
    try {
      const userId = "mock-user-id";
      const { start, end } = req.query;
      
      if (!start || !end) {
        return res.status(400).json({ message: "Start and end dates are required" });
      }
      
      const startDate = new Date(start as string);
      const endDate = new Date(end as string);
      
      const workouts = await storage.getWorkoutsByDateRange(userId, startDate, endDate);
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch calendar workouts" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
