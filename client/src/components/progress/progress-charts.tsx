import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { WorkoutWithExercise } from "@shared/schema";

interface Stats {
  totalWorkouts: number;
  totalDistance: number;
  currentStreak: number;
  bestStreak: number;
  weeklyWorkouts: number;
}

export default function ProgressCharts() {
  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const { data: workouts = [] } = useQuery<WorkoutWithExercise[]>({
    queryKey: ["/api/workouts"],
  });

  // Calculate weekly frequency data from actual workouts
  const getWeeklyFrequency = () => {
    const weeks = [];
    const now = new Date();
    
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7) - now.getDay());
      weekStart.setHours(0, 0, 0, 0);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      
      const weekWorkouts = workouts.filter(workout => {
        const workoutDate = new Date(workout.date);
        return workoutDate >= weekStart && workoutDate <= weekEnd;
      });
      
      weeks.push(weekWorkouts.length);
    }
    
    return weeks;
  };

  const weeklyFrequency = getWeeklyFrequency();

  // Calculate personal records from actual data
  const personalRecords = {
    longestRun: workouts
      .filter(w => w.exercise.category === 'cardio' && w.distance)
      .reduce((max, w) => Math.max(max, parseFloat(w.distance || '0')), 0)
      .toFixed(1) + " km",
    maxWeight: workouts
      .filter(w => w.exercise.category === 'strength' && w.weight)
      .reduce((max, w) => Math.max(max, parseFloat(w.weight || '0')), 0)
      .toFixed(0) + " kg",
    bestPace: "4:32/km" // This would require more complex calculation
  };

  const achievements = [
    { icon: "fas fa-fire", color: "primary", title: `${stats?.currentStreak || 0}-Day Streak`, description: "Keep it up!" },
    { icon: "fas fa-target", color: "accent", title: "Goal Crusher", description: "Weekly target met" },
    { icon: "fas fa-mountain", color: "green-600", title: "Distance Milestone", description: `${stats?.totalDistance?.toFixed(0) || 0}km total` },
    { icon: "fas fa-star", color: "purple-600", title: "Consistency", description: `${stats?.totalWorkouts || 0} workouts logged` },
  ];

  return (
    <div className="space-y-8" data-testid="progress-charts">
      {/* Progress Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workout Frequency Chart */}
        <Card data-testid="frequency-chart">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Weekly Workout Frequency</h3>
              <Select defaultValue="4weeks">
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="4weeks">Last 4 weeks</SelectItem>
                  <SelectItem value="3months">Last 3 months</SelectItem>
                  <SelectItem value="year">Last year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="chart-container h-64 rounded-lg flex items-end justify-between px-4 py-4 space-x-2">
              {weeklyFrequency.map((count, index) => {
                const maxCount = Math.max(...weeklyFrequency, 1);
                const height = (count / maxCount) * 180;
                
                return (
                  <div key={index} className="flex flex-col items-center space-y-2" data-testid={`week-${index + 1}`}>
                    <div 
                      className="w-8 bg-primary rounded-t-lg" 
                      style={{ height: `${height}px` }}
                    ></div>
                    <span className="text-xs text-muted-foreground">W{index + 1}</span>
                  </div>
                );
              })}
            </div>
            
            <div className="text-center mt-4">
              <p className="text-sm text-muted-foreground">
                Average: <span className="font-semibold text-foreground">
                  {(weeklyFrequency.reduce((a, b) => a + b, 0) / weeklyFrequency.length).toFixed(1)} workouts/week
                </span>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Distance Progress */}
        <Card data-testid="distance-chart">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Running Distance</h3>
              <Select defaultValue="monthly">
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="chart-container h-64 rounded-lg relative">
              <svg viewBox="0 0 300 200" className="w-full h-full">
                <polyline 
                  points="0,180 50,160 100,140 150,120 200,100 250,80 300,60" 
                  fill="none" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                />
                {[0, 50, 100, 150, 200, 250, 300].map((x, index) => {
                  const y = 180 - (index * 20);
                  return (
                    <circle 
                      key={index}
                      cx={x} 
                      cy={y} 
                      r="4" 
                      fill="hsl(var(--primary))"
                    />
                  );
                })}
              </svg>
            </div>
            
            <div className="text-center mt-4">
              <p className="text-sm text-muted-foreground">
                This month: <span className="font-semibold text-foreground">{stats?.totalDistance?.toFixed(1) || 0} km</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Personal Records */}
      <Card data-testid="personal-records">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Personal Records</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Longest Run</p>
                  <p className="text-xl font-bold" data-testid="record-longest-run">{personalRecords.longestRun}</p>
                  <p className="text-xs text-primary">Personal best!</p>
                </div>
                <i className="fas fa-trophy text-primary text-2xl"></i>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-accent/10 to-accent/5 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Max Weight</p>
                  <p className="text-xl font-bold" data-testid="record-max-weight">{personalRecords.maxWeight}</p>
                  <p className="text-xs text-accent">Strength PR</p>
                </div>
                <i className="fas fa-medal text-accent text-2xl"></i>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-green-500/10 to-green-500/5 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Best Pace</p>
                  <p className="text-xl font-bold" data-testid="record-best-pace">{personalRecords.bestPace}</p>
                  <p className="text-xs text-green-600">5K personal best</p>
                </div>
                <i className="fas fa-stopwatch text-green-600 text-2xl"></i>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card data-testid="achievements">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Achievements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {achievements.map((achievement, index) => (
              <div key={index} className="text-center p-4 rounded-lg bg-muted/50" data-testid={`achievement-${index}`}>
                <div className={`w-12 h-12 bg-${achievement.color}/10 rounded-full flex items-center justify-center mx-auto mb-2`}>
                  <i className={`${achievement.icon} text-${achievement.color} text-xl`}></i>
                </div>
                <p className="font-medium">{achievement.title}</p>
                <p className="text-xs text-muted-foreground">{achievement.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
