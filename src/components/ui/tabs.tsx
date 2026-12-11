"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
}

interface TabsNavProps {
  tabs: TabOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function TabsNav({ tabs, value, onChange, className }: TabsNavProps) {
  return (
    <div className="no-scrollbar -mx-1 w-full overflow-x-auto px-1 pb-1 sm:mx-0 sm:w-auto sm:overflow-visible sm:px-0 sm:pb-0">
      <div
        role="tablist"
        className={cn(
          "inline-flex min-w-full items-center gap-1 rounded-lg border border-border bg-muted/60 p-1 sm:min-w-0",
          className
        )}
      >
        {tabs.map((tab) => {
          const active = tab.value === value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.value)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-xs font-medium transition-all cursor-pointer sm:flex-none sm:px-3.5 sm:text-sm",
                active
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none",
                    active
                      ? "bg-primary/10 text-primary"
                      : "bg-background/80 text-muted-foreground"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
