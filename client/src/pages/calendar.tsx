import { Card, CardContent } from "@/components/ui/card";
import WorkoutCalendar from "@/components/calendar/workout-calendar";

export default function Calendar() {
  return (
    <div className="p-4 lg:p-8" data-testid="calendar-page">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold mb-2">Workout Calendar</h1>
        <p className="text-muted-foreground">View your fitness journey at a glance</p>
      </div>

      <WorkoutCalendar />

      {/* Calendar Legend */}
      <Card className="mt-6" data-testid="calendar-legend">
        <CardContent className="p-4">
          <h4 className="font-medium mb-3">Workout Types</h4>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-primary rounded-full"></div>
              <span className="text-sm">Cardio</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-accent rounded-full"></div>
              <span className="text-sm">Strength</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">Yoga</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
