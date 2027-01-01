import { Github } from "lucide-react";

import { BrandMark } from "@/components/brand-mark";
import { ThemeMenu } from "@/components/theme-menu";
import { Button } from "@/components/ui/button";

const REPO_URL = "https://github.com/parth-3010/habit-grid";

export function SiteHeader({ preference, onPreferenceChange, dark }) {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <a
          href={import.meta.env.BASE_URL}
          className="flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          aria-label="HabitGrid home"
        >
          <BrandMark />
          <span className="text-lg font-bold tracking-tight">
            Habit<span className="text-muted-foreground">Grid</span>
          </span>
        </a>

        <div className="flex items-center gap-1">
          <ThemeMenu
            preference={preference}
            onPreferenceChange={onPreferenceChange}
            dark={dark}
          />
          <Button variant="ghost" size="icon" asChild>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="View source on GitHub"
            >
              <Github className="size-[1.15rem]" />
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
