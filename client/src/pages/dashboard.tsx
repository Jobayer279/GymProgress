import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "@/lib/exercises";
import type { WorkoutWithExercise } from "@shared/schema";

interface Stats {
  totalWorkouts: number;
  totalDistance: number;
  currentStreak: number;
  bestStreak: number;
  weeklyWorkouts: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const { data: workouts, isLoading: workoutsLoading } = useQuery<WorkoutWithExercise[]>({
    queryKey: ["/api/workouts"],
  });

  const recentWorkouts = workouts?.slice(0, 3) || [];

  const formatDate = (date: string) => {
    const now = new Date();
    const workoutDate = new Date(date);
    const diffTime = Math.abs(now.getTime() - workoutDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    return `${diffDays - 1} days ago`;
  };

  const weekProgress = stats?.weeklyWorkouts ? Math.min((stats.weeklyWorkouts / 5) * 100, 100) : 0;
  const weekDays = ["M", "T", "W", "T", "F", "S", "S"];
  const completedDays = Array(7).fill(false).map((_, i) => i < (stats?.weeklyWorkouts || 0));

  if (statsLoading || workoutsLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-muted rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="dashboard">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold mb-2">
          Welcome back, Alex! 💪
        </h1>
        <p className="text-muted-foreground">Ready to crush your fitness goals today?</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 mb-8">
        <Card className="workout-card" data-testid="stat-weekly-workouts">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold">{stats?.weeklyWorkouts || 0} workouts</p>
                <p className="text-xs text-green-600 mt-1">Keep it up!</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <i className="fas fa-fire text-primary text-xl"></i>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="workout-card" data-testid="stat-total-distance">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Distance</p>
                <p className="text-2xl font-bold">{stats?.totalDistance?.toFixed(1) || 0} km</p>
                <p className="text-xs text-green-600 mt-1">Great progress!</p>
              </div>
              <div className="p-3 bg-accent/10 rounded-full">
                <i className="fas fa-route text-accent text-xl"></i>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="workout-card" data-testid="stat-best-streak">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Best Streak</p>
                <p className="text-2xl font-bold">{stats?.bestStreak || 0} days</p>
                <p className="text-xs text-green-600 mt-1">Amazing!</p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <i className="fas fa-trophy text-green-600 text-xl"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Action */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-primary to-accent p-6 lg:p-8 rounded-xl text-white">
          <h2 className="text-xl lg:text-2xl font-bold mb-2">Ready for today's workout?</h2>
          <p className="text-primary-foreground/90 mb-4">Let's get moving and achieve your fitness goals!</p>
          <Link href="/log-workout">
            <a 
              className="inline-flex items-center bg-white text-primary px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              data-testid="button-log-workout"
            >
              <i className="fas fa-plus-circle mr-2"></i>
              Log New Workout
            </a>
          </Link>
        </div>
      </div>

      {/* Recent Activity & Weekly Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Workouts */}
        <Card data-testid="recent-workouts">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Recent Workouts</h3>
              <Link href="/calendar">
                <a className="text-primary text-sm hover:underline" data-testid="link-view-all">
                  View all
                </a>
              </Link>
            </div>
            
            <div className="space-y-3">
              {recentWorkouts.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No workouts yet. Start your fitness journey!</p>
              ) : (
                recentWorkouts.map((workout) => (
                  <div key={workout.id} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50" data-testid={`workout-${workout.id}`}>
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <i className={`${CATEGORY_ICONS[workout.exercise.category as keyof typeof CATEGORY_ICONS]} ${CATEGORY_COLORS[workout.exercise.category as keyof typeof CATEGORY_COLORS]}`}></i>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{workout.exercise.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {workout.duration && `${workout.duration} min`}
                        {workout.distance && ` • ${workout.distance} km`}
                        {workout.calories && ` • ${workout.calories} cal`}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(workout.date.toString())}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Progress */}
        <Card data-testid="weekly-progress">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Weekly Progress</h3>
            <div className="space-y-4">
              {/* Progress Ring */}
              <div className="flex items-center justify-center">
                <div className="relative w-32 h-32">
                  <svg className="w-full h-full progress-ring" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--muted))" strokeWidth="8"/>
                    <circle 
                      cx="60" 
                      cy="60" 
                      r="54" 
                      fill="none" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth="8" 
                      strokeDasharray="339.292" 
                      strokeDashoffset={339.292 * (1 - weekProgress / 100)} 
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold" data-testid="progress-percentage">{Math.round(weekProgress)}%</div>
                      <div className="text-xs text-muted-foreground">Weekly Goal</div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {weekDays.map((day, index) => (
                  <div key={day} className="text-center" data-testid={`day-${day}`}>
                    <div className="text-xs text-muted-foreground mb-1">{day}</div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      completedDays[index] 
                        ? "bg-primary text-white" 
                        : index === new Date().getDay() - 1
                          ? "bg-muted border-2 border-primary" 
                          : "bg-muted"
                    }`}>
                      {completedDays[index] && <i className="fas fa-check text-white text-xs"></i>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
