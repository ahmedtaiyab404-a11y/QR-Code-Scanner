import { Link, useLocation } from "wouter";
import { Home, Camera, Plus, History } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/scan", icon: Camera, label: "Scan" },
  { path: "/generate", icon: Plus, label: "Generate" },
  { path: "/history", icon: History, label: "History" },
];

export default function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav className="bg-card border-t border-border px-4 py-2">
      <div className="flex justify-around">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location === path;
          return (
            <Link
              key={path}
              href={path}
              className={cn(
                "flex flex-col items-center py-2 px-3 rounded-lg transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              data-testid={`nav-${label.toLowerCase()}`}
            >
              <Icon className="h-5 w-5 mb-1" />
              <span className="text-xs font-medium">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
