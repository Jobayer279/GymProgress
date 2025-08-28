import ProgressCharts from "@/components/progress/progress-charts";

export default function Progress() {
  return (
    <div className="p-4 lg:p-8" data-testid="progress-page">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold mb-2">Progress Tracking</h1>
        <p className="text-muted-foreground">Visualize your fitness journey and achievements</p>
      </div>

      <ProgressCharts />
    </div>
  );
}
