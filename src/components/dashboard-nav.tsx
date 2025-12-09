"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Home,
  LayoutGrid,
  ListChecks,
  Settings,
  BookOpen,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/dashboard/homes", label: "My Homes", icon: Home },
  { href: "/dashboard/tasks", label: "Tasks", icon: ListChecks, count: 3 },
  { href: "/dashboard/resources", label: "Resources", icon: BookOpen },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="grid items-start gap-2">
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <span
            className={cn(
              "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
              pathname === item.href ? "bg-accent" : "transparent"
            )}
          >
            <item.icon className="mr-2 h-4 w-4" />
            <span>{item.label}</span>
            {item.count && (
              <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                {item.count}
              </Badge>
            )}
          </span>
        </Link>
      ))}
    </nav>
  );
}

export function SettingsNav() {
    const pathname = usePathname();
    return (
        <Link href="/dashboard/settings">
            <span
            className={cn(
                "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                pathname === "/dashboard/settings" ? "bg-accent" : "transparent"
            )}
            >
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
            </span>
        </Link>
    )
}
