"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  BookOpen,
  CalendarCheck2,
  Code2,
  FlaskConical,
  Home,
  Layers,
  Menu,
  Network,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AppTheme, type RecentLesson, useVizStore } from "@/store/vizStore";
import { CommandPalette } from "./CommandPalette";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPrefixes?: string[];
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  {
    href: "/explorer",
    label: "Problems",
    icon: Code2,
    matchPrefixes: ["/explorer"],
  },
  {
    href: "/patterns",
    label: "Patterns",
    icon: Network,
    matchPrefixes: ["/patterns"],
  },
  {
    href: "/learn",
    label: "Learn",
    icon: BookOpen,
    matchPrefixes: [
      "/learn",
      "/fundamentals",
      "/sql",
      "/os",
      "/oop-csharp",
      "/backend",
      "/cloud-k8s",
      "/ai",
      "/labs",
      "/roadmap",
    ],
  },
  {
    href: "/playground",
    label: "Playground",
    icon: FlaskConical,
    matchPrefixes: ["/playground"],
  },
  {
    href: "/revision",
    label: "My Progress",
    icon: CalendarCheck2,
    matchPrefixes: ["/revision"],
  },
];

const THEMES: {
  id: AppTheme;
  label: string;
  swatch: string;
}[] = [
  { id: "meadow", label: "Wildflower Meadow", swatch: "#80ac63" },
  { id: "lagoon", label: "Tidal Lagoon", swatch: "#268c93" },
  { id: "dune", label: "Desert Clay", swatch: "#d08044" },
  { id: "alpine", label: "Alpine Dusk", swatch: "#7f8dce" },
  { id: "dark-glass", label: "Obsidian", swatch: "#141822" },
  { id: "light-glass", label: "Arctic Glass", swatch: "#e2effc" },
  { id: "midnight-glass", label: "Midnight Ocean", swatch: "#0b2442" },
  { id: "twilight-glass", label: "Aurora", swatch: "#1f1d40" },
  { id: "forest-glass", label: "Forest", swatch: "#0f291c" },
  { id: "sunset-glass", label: "Sunset", swatch: "#29181e" },
  { id: "paper-glass", label: "Paper", swatch: "#f3ece0" },
  { id: "amoled-glass", label: "AMOLED", swatch: "#000000" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    theme,
    setTheme,
    sidebarCollapsed,
    toggleSidebar,
    setCommandOpen,
    isFullscreen,
    recordRecentLesson,
  } = useVizStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Hydrate saved theme & recent lesson cleanly on client mount
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("vislc-theme") as AppTheme | null;
      if (savedTheme && THEMES.some((t) => t.id === savedTheme)) {
        setTheme(savedTheme);
      }
      const raw = window.localStorage.getItem("vislc-recent-lesson");
      if (raw) {
        const parsed = JSON.parse(raw) as RecentLesson;
        if (parsed?.href && parsed?.title && !useVizStore.getState().recentLesson) {
          recordRecentLesson(parsed);
        }
      }
    } catch {
      // Ignore invalid local state
    }
  }, [recordRecentLesson, setTheme]);

  const breadcrumb = (() => {
    if (pathname === "/") return "Home";
    if (pathname.startsWith("/learn/")) return "Learn / Course reader";
    if (pathname === "/learn") return "Learn / CS & Engineering";
    if (pathname === "/playground") return "Playground";
    if (pathname === "/roadmap") return "Learn / Coverage & Roadmap";
    if (pathname.startsWith("/explorer/")) {
      return pathname === "/explorer/debugger"
        ? "Playground / Visual Debugger"
        : `Problems / ${pathname.replace("/explorer/", "")}`;
    }
    if (pathname.startsWith("/patterns/")) {
      return pathname === "/patterns/trainer"
        ? "Patterns / Recognition Trainer"
        : `Patterns / ${pathname.replace("/patterns/", "")}`;
    }
    if (pathname.startsWith("/labs/")) {
      return `Learn / ${pathname.replace("/labs/", "")}`;
    }
    const routeTitles: Record<string, string> = {
      "/explorer": "Problems",
      "/patterns": "Patterns",
      "/fundamentals": "Learn / Data Structures & Sorting",
      "/sql": "Learn / SQL & PostgreSQL",
      "/os": "Learn / Operating Systems",
      "/oop-csharp": "Learn / OOP & C#",
      "/backend": "Learn / REST APIs & Kafka",
      "/cloud-k8s": "Learn / Docker, Kubernetes & Cloud",
      "/ai": "Learn / AI, ML & Transformers",
      "/revision": "My Progress",
    };
    return routeTitles[pathname] ?? "Visual Studio";
  })();

  if (isFullscreen) {
    return (
      <div className="min-h-screen w-full studio-backdrop text-[var(--text-primary)]">
        <CommandPalette />
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row text-[var(--text-primary)]">
      <CommandPalette />

      {/* Compact 6-Destination Navigation Rail */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 border-r border-[var(--glass-border)] bg-[var(--bg-canvas)]/70 backdrop-blur-2xl transition-all duration-200 z-30",
          sidebarCollapsed ? "w-[68px]" : "w-52"
        )}
      >
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-[var(--glass-border)]">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-400/20 to-violet-500/20 border border-white/15 flex items-center justify-center shrink-0">
              <Layers className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                VisLc
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-colors"
            aria-label={sidebarCollapsed ? "Expand navigation" : "Collapse navigation"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-2.5 py-4 space-y-1" aria-label="Primary Navigation">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.matchPrefixes?.some(
                    (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
                  ) ?? pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={sidebarCollapsed ? item.label : undefined}
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] transition-colors",
                  active
                    ? "text-[var(--text-primary)] font-medium"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-white/[0.07] border border-[var(--glass-border)]"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 w-4 h-4 shrink-0 transition-colors",
                    active ? "text-[var(--accent-cyan)]" : "text-[var(--text-muted)]"
                  )}
                />
                {!sidebarCollapsed && (
                  <span className="relative z-10 truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="px-4 py-3 border-t border-[var(--glass-border)] text-xs text-[var(--text-muted)]">
            Interactive CS Visual Lab
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 px-4 lg:px-8 border-b border-[var(--glass-border)] bg-[var(--bg-canvas)]/70 backdrop-blur-xl sticky top-0 z-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-[var(--text-primary)] hover:bg-white/[0.05]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <span className="text-[13px] font-medium text-[var(--text-secondary)] truncate">
              {breadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-full glass-chip text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Search className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
              <span className="hidden sm:inline">Search topics & problems...</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[11px] font-mono rounded-full bg-white/[0.06] text-[var(--text-muted)]">
                Ctrl K
              </kbd>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setThemeOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full glass-chip text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                aria-label="Choose visual theme" aria-expanded={themeOpen}
              >
                <Palette className="w-3.5 h-3.5 text-[var(--accent-cyan)]" />
                <span className="hidden sm:inline">
                  {THEMES.find((t) => t.id === theme)?.label ?? "Theme"}
                </span>
              </button>

              {themeOpen && (
                <div className="absolute right-0 mt-2 w-56 max-h-[75dvh] overflow-y-auto rounded-2xl glass-panel-strong theme-list p-1.5 z-50 space-y-0.5">
                  {THEMES.map((t) => {
                    const selected = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        aria-pressed={selected}
                        type="button"
                        onClick={() => {
                          setTheme(t.id);
                          setThemeOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-colors",
                          selected
                            ? "bg-sky-400/20 text-[var(--accent-cyan)] font-medium"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04]"
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/25"
                            style={{ backgroundColor: t.swatch }}
                          />
                          {t.label}
                        </span>
                        {selected && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden glass-panel-strong border-b border-[var(--glass-border)] p-4 z-20">
            <div className="grid grid-cols-2 gap-1.5">
              {PRIMARY_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium",
                      active
                        ? "bg-white/[0.08] text-[var(--accent-cyan)]"
                        : "text-[var(--text-secondary)] hover:bg-white/[0.04]"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0 px-4 py-5 lg:px-8 lg:py-6">{children}</main>
      </div>
    </div>
  );
}
