"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Home,
  Map as MapIcon,
  Repeat,
  Settings as SettingsIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAppStore } from "@/lib/state/app-store";
import { dueReviewItems } from "@/lib/domain/review";
import { currentStreak } from "@/lib/domain/progression";
import { cn } from "@/lib/utils";
import { StreakIndicator } from "@/components/gamification";
import { LoadingState } from "@/components/ui/states";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
}

const NAV: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/path", label: "Learning Path", icon: MapIcon },
  { href: "/practice", label: "Practice", icon: BookOpen },
  { href: "/review", label: "Review", icon: Repeat },
  { href: "/progress", label: "Progress", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md px-2 py-1.5" aria-label="ExcelQuest home">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <span className="text-sm font-bold">EQ</span>
      </span>
      <span className="text-base font-semibold tracking-tight">ExcelQuest</span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state, hydrated } = useAppStore();

  const dueCount = hydrated ? dueReviewItems(state).length : 0;
  const streak = hydrated ? currentStreak(state) : 0;

  const navItems = NAV.map((item) => ({ ...item, badge: item.href === "/review" ? dueCount : 0 }));

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface md:flex">
        <div className="p-4">
          <Brand />
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/12 text-primary-strong"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.badge > 0 ? (
                  <span className="rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-foreground tabular">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total XP</span>
            <span className="font-semibold tabular">{state.xp.total}</span>
          </div>
          <StreakIndicator current={streak} longest={state.streak.longest} className="mt-3" />
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface px-4 py-3 md:hidden">
        <Brand />
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold tabular text-muted-foreground">
            {state.xp.total} XP
          </span>
        </div>
      </header>

      <main className="md:pl-64">
        <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 md:px-8 md:pb-12">
          {hydrated ? children : <LoadingState label="Loading your progress…" />}
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-border bg-surface md:hidden"
        aria-label="Primary"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 py-2 text-[10px] font-medium",
                active ? "text-primary-strong" : "text-muted-foreground",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
              <span className="truncate px-0.5">{item.label}</span>
              {item.badge > 0 ? (
                <span className="absolute right-3 top-1 h-4 min-w-4 rounded-full bg-accent px-1 text-[9px] font-semibold leading-4 text-accent-foreground tabular">
                  {item.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
