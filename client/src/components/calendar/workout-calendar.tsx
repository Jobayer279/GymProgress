import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORY_COLORS } from "@/lib/exercises";
import type { WorkoutWithExercise } from "@shared/schema";

export default function WorkoutCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startOfCalendar = new Date(startOfMonth);
  startOfCalendar.setDate(startOfCalendar.getDate() - startOfMonth.getDay());
  const endOfCalendar = new Date(endOfMonth);
  endOfCalendar.setDate(endOfCalendar.getDate() + (6 - endOfMonth.getDay()));

  const { data: workouts = [] } = useQuery<WorkoutWithExercise[]>({
    queryKey: ["/api/workouts/calendar", { 
      start: startOfCalendar.toISOString(), 
      end: endOfCalendar.toISOString() 
    }],
  });

  const getWorkoutsForDate = (date: Date) => {
    return workouts.filter(workout => {
      const workoutDate = new Date(workout.date);
      return workoutDate.toDateString() === date.toDateString();
    });
  };

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const isToday = (date: Date) => {
    return date.toDateString() === new Date().toDateString();
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  const getDaysInCalendar = () => {
    const days = [];
    const current = new Date(startOfCalendar);
    
    while (current <= endOfCalendar) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <Card className="overflow-hidden" data-testid="workout-calendar">
      <div className="flex items-center justify-between p-6 border-b border-border">
        <h2 className="text-xl font-semibold" data-testid="calendar-month">{monthName}</h2>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth(-1)}
            data-testid="button-previous-month"
          >
            <i className="fas fa-chevron-left"></i>
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={goToToday}
            data-testid="button-today"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigateMonth(1)}
            data-testid="button-next-month"
          >
            <i className="fas fa-chevron-right"></i>
          </Button>
        </div>
      </div>

      <CardContent className="p-6">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-px mb-2">
          {dayHeaders.map(day => (
            <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
          {getDaysInCalendar().map((day, index) => {
            const dayWorkouts = getWorkoutsForDate(day);
            const isCurrentDay = isToday(day);
            const isInCurrentMonth = isCurrentMonth(day);

            return (
              <div
                key={index}
                className={`bg-card p-2 min-h-[80px] ${
                  isCurrentDay ? "bg-primary/10 border-2 border-primary" : ""
                } ${!isInCurrentMonth ? "text-muted-foreground" : ""}`}
                data-testid={`calendar-day-${day.getDate()}`}
              >
                <div className={`text-sm mb-1 ${isCurrentDay ? "font-semibold" : ""}`}>
                  {day.getDate()}
                </div>
                {isCurrentDay && (
                  <div className="text-xs text-primary">Today</div>
                )}
                <div className="flex flex-wrap gap-1">
                  {dayWorkouts.slice(0, 3).map((workout, workoutIndex) => {
                    const colorClass = CATEGORY_COLORS[workout.exercise.category as keyof typeof CATEGORY_COLORS];
                    const bgColor = colorClass?.replace("text-", "bg-") || "bg-primary";
                    
                    return (
                      <div
                        key={workoutIndex}
                        className={`w-2 h-2 rounded-full ${bgColor}`}
                        title={workout.exercise.name}
                        data-testid={`workout-dot-${workout.id}`}
                      ></div>
                    );
                  })}
                  {dayWorkouts.length > 3 && (
                    <div className="text-xs text-muted-foreground">+{dayWorkouts.length - 3}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
