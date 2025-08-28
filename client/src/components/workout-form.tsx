import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Search, TrainTrack, Dumbbell, Leaf } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertWorkoutSchema, type InsertWorkout, type Exercise } from "@shared/schema";
import { cn } from "@/lib/utils";

const workoutTypes = [
  { value: 'cardio', label: 'Cardio', icon: TrainTrack, color: 'text-primary' },
  { value: 'strength', label: 'Strength', icon: Dumbbell, color: 'text-accent' },
  { value: 'yoga', label: 'Yoga', icon: Leaf, color: 'text-green-600' },
];

export default function WorkoutForm() {
  const [, setLocation] = useLocation();
  const [selectedType, setSelectedType] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertWorkout>({
    resolver: zodResolver(insertWorkoutSchema.extend({
      duration: insertWorkoutSchema.shape.duration.min(1, "Duration must be at least 1 minute"),
    })),
    defaultValues: {
      exerciseName: '',
      workoutType: '',
      duration: 0,
      intensity: '',
      distance: undefined,
      calories: undefined,
      weight: undefined,
      notes: '',
    },
  });

  // Fetch exercises based on search or type
  const { data: exercises = [] } = useQuery<Exercise[]>({
    queryKey: ['/api/exercises', { search: searchQuery, type: selectedType }],
    enabled: searchQuery.length > 0 || selectedType.length > 0,
  });

  const createWorkoutMutation = useMutation({
    mutationFn: (workoutData: InsertWorkout) => 
      apiRequest('POST', '/api/workouts', workoutData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workouts'] });
      toast({
        title: "Workout logged successfully!",
        description: "Great job on completing your workout.",
      });
      setLocation('/');
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to log workout",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleWorkoutTypeSelect = (type: string) => {
    setSelectedType(type);
    form.setValue('workoutType', type);
    setSearchQuery(''); // Clear search when type changes
  };

  const handleExerciseSelect = (exercise: Exercise) => {
    form.setValue('exerciseName', exercise.name);
    form.setValue('workoutType', exercise.type);
    setSelectedType(exercise.type);
    setSearchQuery(exercise.name);
  };

  const onSubmit = (data: InsertWorkout) => {
    createWorkoutMutation.mutate(data);
  };

  const filteredExercises = exercises.filter(exercise =>
    exercise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exercise.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Card>
      <CardContent className="p-6 lg:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Workout Type Selection */}
            <div className="space-y-3">
              <label className="block text-sm font-medium">Workout Type</label>
              <div className="grid grid-cols-3 gap-3">
                {workoutTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Button
                      key={type.value}
                      type="button"
                      variant="outline"
                      data-testid={`button-type-${type.value}`}
                      className={cn(
                        "h-auto p-4 flex flex-col items-center space-y-2 transition-all",
                        selectedType === type.value && "border-primary bg-primary/5"
                      )}
                      onClick={() => handleWorkoutTypeSelect(type.value)}
                    >
                      <Icon className={cn("text-2xl", type.color)} />
                      <span className="font-medium">{type.label}</span>
                    </Button>
                  );
                })}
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
                    <div className="relative">
                      <Input
                        {...field}
                        data-testid="input-exercise-search"
                        placeholder="Search exercises..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          field.onChange(e.target.value);
                        }}
                        className="pl-10"
                      />
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Exercise Suggestions */}
            {(searchQuery.length > 0 || selectedType) && (
              <div className="space-y-2" data-testid="exercise-suggestions">
                {filteredExercises.length === 0 ? (
                  <div className="p-3 bg-muted rounded-lg text-center text-muted-foreground">
                    No exercises found
                  </div>
                ) : (
                  filteredExercises.slice(0, 5).map((exercise) => (
                    <div
                      key={exercise.id}
                      data-testid={`exercise-option-${exercise.id}`}
                      className="p-3 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
                      onClick={() => handleExerciseSelect(exercise)}
                    >
                      <div className="font-medium">{exercise.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {exercise.type} • {exercise.description}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Workout Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          {...field}
                          data-testid="input-duration"
                          type="number"
                          placeholder="30"
                          value={field.value || ''}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          className="pr-16"
                        />
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                          min
                        </span>
                      </div>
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
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-intensity">
                          <SelectValue placeholder="Select intensity" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="intense">Intense</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Additional Metrics */}
            <div className="space# thoughts

Looking at the design reference and requirements, I need to create a comprehensive fitness tracking app with:

1. **Data Model**: Exercise logging, workout types (cardio, strength, yoga), progress metrics
2. **Core Features**: Exercise search/selection, workout logging form, calendar view, progress charts
3. **UI Components**: Dashboard with stats, workout form, calendar grid, progress visualization
4. **Responsive Design**: Mobile-first with sidebar navigation on desktop

The design shows a clean, modern interface with:
- Primary color: `hsl(186 100% 42%)` (cyan/teal)
- Secondary color: `hsl(215 28% 17%)` (dark blue)
- Accent color: `hsl(24 95% 53%)` (orange)
- Font: Inter for consistency
- Card-based layout with proper spacing

I'll implement the schema first, then build the storage interface, API routes, and finally the React frontend with proper routing and components.

# useful_guidelines_from_blueprints

Select this blueprint by default unless the user explicitly requests a persistent database. This blueprint provides a fast, robust, and less error-prone in-memory storage solution that is ideal for prototyping and development.

Key guidelines:
- Always think through and generate the data model first in `shared/schema.ts`
- Use in-memory storage (MemStorage) and update `IStorage` interface
- Keep routes thin, use storage interface for CRUD operations
- Use wouter for routing, shadcn for UI components
- Always use `@tanstack/react-query` for data fetching
- Add `data-testid` attributes to interactive elements
- Use proper HSL format for colors in index.css

# directory_structure

```json
[
    {"path": "shared/schema.ts", "status": "overwritten"},
    {"path": "server/storage.ts", "status": "overwritten"},
    {"path": "server/routes.ts", "status": "overwritten"},
    {"path": "client/src/App.tsx", "status": "overwritten"},
    {"path": "client/src/index.css", "status": "overwritten"},
    {"path": "client/src/pages/dashboard.tsx", "status": "new"},
    {"path": "client/src/pages/log-workout.tsx", "status": "new"},
    {"path": "client/src/pages/calendar.tsx", "status": "new"},
    {"path": "client/src/pages/progress.tsx", "status": "new"},
    {"path": "client/src/components/layout/sidebar.tsx", "status": "new"},
    {"path": "client/src/components/layout/mobile-nav.tsx", "status": "new"},
    {"path": "client/src/components/workout/workout-form.tsx", "status": "new"},
    {"path": "client/src/components/workout/exercise-search.tsx", "status": "new"},
    {"path": "client/src/components/calendar/workout-calendar.tsx", "status": "new"},
    {"path": "client/src/components/progress/progress-charts.tsx", "status": "new"},
    {"path": "client/src/lib/exercises.ts", "status": "new"},
    {"path": "tailwind.config.ts", "status": "overwritten"}
]
