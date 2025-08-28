import { useState } from "react";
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

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  return (
    <div className="lg:hidden bg-card border-b border-border sticky top-0 z-50">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center space-x-2">
          <i className="fas fa-dumbbell text-primary text-xl"></i>
          <span className="font-bold text-lg">FitTracker</span>
        </div>
        <button 
          className="p-2"
          onClick={() => setIsOpen(!isOpen)}
          data-testid="mobile-menu-toggle"
        >
          <i className="fas fa-bars text-xl"></i>
        </button>
      </div>
      
      {isOpen && (
        <div className="bg-card border-t border-border">
          <nav className="px-4 py-2 space-y-2">
            {navigation.map((item) => {
              const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  data-testid={`mobile-nav-${item.name.toLowerCase().replace(" ", "-")}`}
                >
                  <a
                    className={cn(
                      "flex items-center space-x-3 px-3 py-2 rounded-md",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    <i className={`${item.icon} w-5`}></i>
                    <span>{item.name}</span>
                  </a>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
