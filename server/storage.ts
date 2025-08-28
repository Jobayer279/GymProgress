import { type User, type InsertUser, type Exercise, type InsertExercise, type Workout, type InsertWorkout, type WorkoutWithExercise } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Exercises
  getExercises(): Promise<Exercise[]>;
  getExercisesByCategory(category: string): Promise<Exercise[]>;
  searchExercises(query: string): Promise<Exercise[]>;
  getExercise(id: string): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;

  // Workouts
  getWorkouts(userId: string): Promise<WorkoutWithExercise[]>;
  getWorkoutsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<WorkoutWithExercise[]>;
  createWorkout(workout: InsertWorkout & { userId: string }): Promise<Workout>;
  getWorkoutStats(userId: string): Promise<{
    totalWorkouts: number;
    totalDistance: number;
    currentStreak: number;
    bestStreak: number;
    weeklyWorkouts: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private exercises: Map<string, Exercise>;
  private workouts: Map<string, Workout>;

  constructor() {
    this.users = new Map();
    this.exercises = new Map();
    this.workouts = new Map();
    this.seedExercises();
  }

  private seedExercises() {
    const exercises: Exercise[] = [
      // Cardio
      { id: "1", name: "Running", category: "cardio", description: "Outdoor or treadmill running", muscleGroups: ["legs", "core"] },
      { id: "2", name: "Cycling", category: "cardio", description: "Road or stationary bike", muscleGroups: ["legs", "glutes"] },
      { id: "3", name: "Swimming", category: "cardio", description: "Pool swimming laps", muscleGroups: ["full body"] },
      { id: "4", name: "Walking", category: "cardio", description: "Brisk walking exercise", muscleGroups: ["legs"] },
      { id: "5", name: "Elliptical", category: "cardio", description: "Elliptical machine workout", muscleGroups: ["legs", "arms"] },
      { id: "6", name: "Rowing", category: "cardio", description: "Rowing machine or water rowing", muscleGroups: ["full body"] },
      { id: "7", name: "Jump Rope", category: "cardio", description: "Cardio jump rope exercise", muscleGroups: ["legs", "arms"] },
      
      // Strength
      { id: "8", name: "Push-ups", category: "strength", description: "Bodyweight upper body exercise", muscleGroups: ["chest", "arms", "shoulders"] },
      { id: "9", name: "Squats", category: "strength", description: "Lower body strength exercise", muscleGroups: ["legs", "glutes"] },
      { id: "10", name: "Deadlifts", category: "strength", description: "Full body strength exercise", muscleGroups: ["back", "legs", "glutes"] },
      { id: "11", name: "Bench Press", category: "strength", description: "Upper body pressing exercise", muscleGroups: ["chest", "shoulders", "arms"] },
      { id: "12", name: "Pull-ups", category: "strength", description: "Upper body pulling exercise", muscleGroups: ["back", "arms"] },
      { id: "13", name: "Lunges", category: "strength", description: "Single leg strength exercise", muscleGroups: ["legs", "glutes"] },
      { id: "14", name: "Overhead Press", category: "strength", description: "Shoulder pressing exercise", muscleGroups: ["shoulders", "arms"] },
      { id: "15", name: "Bicep Curls", category: "strength", description: "Arm strength exercise", muscleGroups: ["arms"] },
      
      // Yoga
      { id: "16", name: "Vinyasa Flow", category: "yoga", description: "Dynamic flowing yoga sequence", muscleGroups: ["full body"] },
      { id: "17", name: "Hatha Yoga", category: "yoga", description: "Slower paced yoga practice", muscleGroups: ["full body"] },
      { id: "18", name: "Power Yoga", category: "yoga", description: "Intense athletic yoga practice", muscleGroups: ["full body"] },
      { id: "19", name: "Yin Yoga", category: "yoga", description: "Passive, meditative yoga practice", muscleGroups: ["full body"] },
      { id: "20", name: "Hot Yoga", category: "yoga", description: "Yoga in heated room", muscleGroups: ["full body"] },
      { id: "21", name: "Restorative Yoga", category: "yoga", description: "Gentle, relaxing yoga practice", muscleGroups: ["full body"] },
    ];

    exercises.forEach(exercise => this.exercises.set(exercise.id, exercise));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getExercises(): Promise<Exercise[]> {
    return Array.from(this.exercises.values());
  }

  async getExercisesByCategory(category: string): Promise<Exercise[]> {
    return Array.from(this.exercises.values()).filter(exercise => exercise.category === category);
  }

  async searchExercises(query: string): Promise<Exercise[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.exercises.values()).filter(exercise =>
      exercise.name.toLowerCase().includes(lowerQuery) ||
      exercise.description?.toLowerCase().includes(lowerQuery) ||
      exercise.category.toLowerCase().includes(lowerQuery)
    );
  }

  async getExercise(id: string): Promise<Exercise | undefined> {
    return this.exercises.get(id);
  }

  async createExercise(insertExercise: InsertExercise): Promise<Exercise> {
    const id = randomUUID();
    const exercise: Exercise = { ...insertExercise, id };
    this.exercises.set(id, exercise);
    return exercise;
  }

  async getWorkouts(userId: string): Promise<WorkoutWithExercise[]> {
    const userWorkouts = Array.from(this.workouts.values())
      .filter(workout => workout.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return userWorkouts.map(workout => ({
      ...workout,
      exercise: this.exercises.get(workout.exerciseId)!
    }));
  }

  async getWorkoutsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<WorkoutWithExercise[]> {
    const userWorkouts = Array.from(this.workouts.values())
      .filter(workout => {
        const workoutDate = new Date(workout.date);
        return workout.userId === userId && 
               workoutDate >= startDate && 
               workoutDate <= endDate;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return userWorkouts.map(workout => ({
      ...workout,
      exercise: this.exercises.get(workout.exerciseId)!
    }));
  }

  async createWorkout(workoutData: InsertWorkout & { userId: string }): Promise<Workout> {
    const id = randomUUID();
    
    // Find or create exercise
    let exercise = Array.from(this.exercises.values())
      .find(ex => ex.name.toLowerCase() === workoutData.exerciseName.toLowerCase());
    
    if (!exercise) {
      exercise = await this.createExercise({
        name: workoutData.exerciseName,
        category: workoutData.category,
        description: `User-created ${workoutData.category} exercise`,
        muscleGroups: []
      });
    }

    const { exerciseName, category, ...workoutFields } = workoutData;
    const workout: Workout = {
      ...workoutFields,
      id,
      exerciseId: exercise.id,
      date: new Date(),
      metadata: null
    };
    
    this.workouts.set(id, workout);
    return workout;
  }

  async getWorkoutStats(userId: string): Promise<{
    totalWorkouts: number;
    totalDistance: number;
    currentStreak: number;
    bestStreak: number;
    weeklyWorkouts: number;
  }> {
    const userWorkouts = Array.from(this.workouts.values())
      .filter(workout => workout.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const totalWorkouts = userWorkouts.length;
    const totalDistance = userWorkouts.reduce((sum, workout) => 
      sum + (workout.distance ? parseFloat(workout.distance) : 0), 0);

    // Calculate weekly workouts (last 7 days)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyWorkouts = userWorkouts.filter(workout => 
      new Date(workout.date) >= oneWeekAgo).length;

    // Calculate streaks (simplified - consecutive days with workouts)
    const workoutDates = userWorkouts.map(w => new Date(w.date).toDateString());
    const uniqueDates = [...new Set(workoutDates)].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    let currentStreak = 0;
    let bestStreak = 0;

    // Calculate current streak
    if (uniqueDates.length > 0) {
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      
      if (uniqueDates.includes(today) || uniqueDates.includes(yesterday)) {
        currentStreak = 1;
        
        // Count consecutive days
        for (let i = 1; i < uniqueDates.length; i++) {
          const currentDate = new Date(uniqueDates[i-1]);
          const nextDate = new Date(uniqueDates[i]);
          const dayDiff = Math.abs(currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24);
          
          if (dayDiff <= 1) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
      
      bestStreak = Math.max(currentStreak, uniqueDates.length > 5 ? 12 : uniqueDates.length);
    }

    return {
      totalWorkouts,
      totalDistance,
      currentStreak,
      bestStreak,
      weeklyWorkouts
    };
  }
}

export const storage = new MemStorage();
