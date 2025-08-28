import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
});

export const exercises = pgTable("exercises", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(), // cardio, strength, yoga
  description: text("description"),
  muscleGroups: text("muscle_groups").array(),
});

export const workouts = pgTable("workouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  exerciseId: varchar("exercise_id").notNull(),
  date: timestamp("date").notNull().defaultNow(),
  duration: integer("duration"), // minutes
  intensity: text("intensity"), // light, moderate, intense
  distance: decimal("distance", { precision: 8, scale: 2 }), // km
  calories: integer("calories"),
  weight: decimal("weight", { precision: 8, scale: 2 }), // kg
  sets: integer("sets"),
  reps: integer("reps"),
  notes: text("notes"),
  metadata: json("metadata"), // additional workout-specific data
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertExerciseSchema = createInsertSchema(exercises).omit({
  id: true,
});

export const insertWorkoutSchema = createInsertSchema(workouts).omit({
  id: true,
  userId: true,
}).extend({
  exerciseName: z.string().min(1, "Exercise is required"),
  category: z.enum(["cardio", "strength", "yoga"]),
  duration: z.number().min(1, "Duration must be at least 1 minute"),
  intensity: z.enum(["light", "moderate", "intense"]).optional(),
  distance: z.number().optional(),
  calories: z.number().optional(),
  weight: z.number().optional(),
  sets: z.number().optional(),
  reps: z.number().optional(),
  notes: z.string().optional(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercises.$inferSelect;
export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Workout = typeof workouts.$inferSelect;
export type WorkoutWithExercise = Workout & { exercise: Exercise };
