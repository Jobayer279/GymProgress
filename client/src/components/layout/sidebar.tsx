import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: "fas fa-chart-line",
  },
  {
    name: "Log Workout",
    href: "/log-workout", 
    icon: "fas fa-plus-circle",
  },
  {
    name: "Calendar",
    href: "/calendar",
    icon: "fas fa-calendar-alt",
  },
  {
    name: "Progress",
    href: "/progress",
    icon: "fas fa-chart-bar",
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:bg-card lg:border-r lg:border-border">
      <div className="flex items-center space-x-2 px-6 py-4 border-b border-border">
        <i className="fas fa-dumbbell text-primary text-2xl"></i>
        <span className="font-bold text-xl">FitTracker</span>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          
          return (
            <Link
              key={item.name}
              href={item.href}
              data-testid={`nav-${item.name.toLowerCase().replace(" ", "-")}`}
            >
              <a
                className={cn(
                  "flex items-center space-x-3 px-3 py-2 rounded-md transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <i className={`${item.icon} w-5`}></i>
                <span>{item.name}</span>
              </a>
            </Link>
          );
        })}
      </nav>
      
      <div className="px-4 py-6 border-t border-border">
        <div className="flex items-center space-x-3 px-3 py-2">
          <img 
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=40&h=40" 
            alt="User profile" 
            className="w-8 h-8 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Alex Johnson</p>
            <p className="text-xs text-muted-foreground truncate">Level 5 Athlete</p>
          </div>
        </div>
      </div>
    </div>
  );
}
