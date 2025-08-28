import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { insertWorkoutSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import ExerciseSearch from "./exercise-search";
import { EXERCISE_CATEGORIES, INTENSITY_LEVELS } from "@/lib/exercises";
import type { Exercise, InsertWorkout } from "@shared/schema";

export default function WorkoutForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const form = useForm<InsertWorkout>({
    resolver: zodResolver(insertWorkoutSchema),
    defaultValues: {
      exerciseName: "",
      category: "cardio",
      duration: 30,
      intensity: "moderate",
      distance: undefined,
      calories: undefined,
      weight: undefined,
      sets: undefined,
      reps: undefined,
      notes: "",
    },
  });

  const createWorkoutMutation = useMutation({
    mutationFn: async (data: InsertWorkout) => {
      const response = await apiRequest("POST", "/api/workouts", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Workout logged successfully!",
        description: "Keep up the great work!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setLocation("/");
    },
    onError: (error) => {
      toast({
        title: "Failed to log workout",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertWorkout) => {
    createWorkoutMutation.mutate(data);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    form.setValue("category", category as "cardio" | "strength" | "yoga");
    
    // Clear exercise selection when category changes
    setSelectedExercise(null);
    form.setValue("exerciseName", "");
  };

  const handleExerciseSelect = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    form.setValue("exerciseName", exercise.name);
    form.setValue("category", exercise.category as "cardio" | "strength" | "yoga");
  };

  return (
    <div className="max-w-2xl" data-testid="workout-form">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold mb-2">Log New Workout</h1>
        <p className="text-muted-foreground">Track your fitness journey, one workout at a time</p>
      </div>

      <div className="bg-card p-6 lg:p-8 rounded-xl border border-border">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Workout Type Selection */}
            <div>
              <label className="block text-sm font-medium mb-3">Workout Type</label>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(EXERCISE_CATEGORIES).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCategorySelect(key)}
                    className={`p-4 border rounded-lg text-center hover:bg-muted transition-all ${
                      selectedCategory === key
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border"
                    }`}
                    data-testid={`category-${key}`}
                  >
                    <i className={`fas ${
                      key === "cardio" ? "fa-running" : 
                      key === "strength" ? "fa-dumbbell" : "fa-leaf"
                    } text-2xl mb-2 ${
                      key === "cardio" ? "text-primary" :
                      key === "strength" ? "text-accent" : "text-green-600"
                    }`}></i>
                    <div className="font-medium">{label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise Search */}
            <FormField
              control={form.control}
              name="exerciseName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Find Exercise</FormLabel>
                  <FormControl>
                    <ExerciseSearch
                      selectedCategory={selectedCategory}
                      onExerciseSelect={handleExerciseSelect}
                      searchValue={field.value}
                      onSearchChange={field.onChange}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Workout Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                        data-testid="input-duration"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="intensity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Intensity</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-intensity">
                          <SelectValue placeholder="Select intensity" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(INTENSITY_LEVELS).map(([key, label]) => (
                          <SelectItem key={key} value={key}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Additional Metrics */}
            <div>
              <h4 className="font-medium mb-3">Additional Metrics (Optional)</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="distance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Distance (km)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.1"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          data-testid="input-distance"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="calories"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Calories</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          data-testid="input-calories"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight (kg)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                          data-testid="input-weight"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      rows={3}
                      placeholder="How did it feel? Any observations..."
                      data-testid="textarea-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                type="submit"
                className="flex-1"
                disabled={createWorkoutMutation.isPending}
                data-testid="button-save-workout"
              >
                {createWorkoutMutation.isPending ? (
                  "Saving..."
                ) : (
                  <>
                    <i className="fas fa-save mr-2"></i>
                    Save Workout
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setLocation("/")}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
