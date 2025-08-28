import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "@/lib/exercises";
import type { Exercise } from "@shared/schema";

interface ExerciseSearchProps {
  selectedCategory?: string;
  onExerciseSelect: (exercise: Exercise) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export default function ExerciseSearch({ 
  selectedCategory, 
  onExerciseSelect, 
  searchValue, 
  onSearchChange 
}: ExerciseSearchProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: exercises = [] } = useQuery<Exercise[]>({
    queryKey: ["/api/exercises/search", { q: searchValue, category: selectedCategory }],
    enabled: searchValue.length > 0 || !!selectedCategory,
  });

  const handleExerciseClick = (exercise: Exercise) => {
    onExerciseSelect(exercise);
    onSearchChange(exercise.name);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <Input
          type="text"
          placeholder="Search exercises..."
          value={searchValue}
          onChange={(e) => {
            onSearchChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10"
          data-testid="input-exercise-search"
        />
        <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"></i>
      </div>
      
      {isOpen && exercises.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {exercises.slice(0, 10).map((exercise) => (
            <div
              key={exercise.id}
              className="p-3 hover:bg-muted cursor-pointer border-b border-border last:border-b-0"
              onClick={() => handleExerciseClick(exercise)}
              data-testid={`exercise-option-${exercise.id}`}
            >
              <div className="flex items-center space-x-3">
                <i className={`${CATEGORY_ICONS[exercise.category as keyof typeof CATEGORY_ICONS]} ${CATEGORY_COLORS[exercise.category as keyof typeof CATEGORY_COLORS]}`}></i>
                <div className="flex-1">
                  <div className="font-medium">{exercise.name}</div>
                  <div className="text-sm text-muted-foreground capitalize">
                    {exercise.category} • {exercise.description}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {isOpen && searchValue.length > 0 && exercises.length === 0 && (
        <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg p-4 text-center text-muted-foreground">
          No exercises found. Your search will create a new exercise.
        </div>
      )}
    </div>
  );
}
