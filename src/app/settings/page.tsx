"use client";
import { useRef, useState, type ChangeEvent } from "react";
import { AlertTriangle, CheckCircle2, Download, RotateCcw, Upload } from "lucide-react";
import { CONTENT_VERSION } from "@/lib/content";
import type { ThemePreference } from "@/lib/domain/types";
import { useAppStore } from "@/lib/state/app-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const inputClasses =
  "w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground " +
  "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 " +
  "focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

function Toggle({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-md border border-border p-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-primary"
      />
    </div>
  );
}

export default function SettingsPage() {
  const { state, updateProfile, resetProgress, exportBackup, importBackup } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMessage, setImportMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "excelquest-backup.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importBackup(text);
      setImportMessage(
        ok
          ? { tone: "success", text: "Backup imported successfully." }
          : { tone: "error", text: "That file is not a valid ExcelQuest backup." },
      );
    } catch {
      setImportMessage({ tone: "error", text: "Could not read that file." });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Personalise ExcelQuest and manage the progress saved in this browser.
        </p>
      </header>

      {/* 1. Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="display-name" className="text-sm font-medium">
              Display name
            </label>
            <input
              id="display-name"
              type="text"
              value={state.profile.displayName}
              placeholder="Your name"
              onChange={(event) => updateProfile({ displayName: event.target.value })}
              onBlur={(event) => updateProfile({ displayName: event.target.value.trim() })}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="timezone" className="text-sm font-medium">
              Timezone
            </label>
            <input
              id="timezone"
              type="text"
              value={state.profile.timezone}
              placeholder="e.g. Europe/London"
              onChange={(event) => updateProfile({ timezone: event.target.value })}
              className={inputClasses}
            />
            <p className="text-xs text-muted-foreground">
              Used to work out your daily streak and activity days.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="daily-goal" className="text-sm font-medium">
              Daily goal (XP)
            </label>
            <input
              id="daily-goal"
              type="number"
              min={10}
              step={10}
              value={state.profile.dailyGoalXp}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) {
                  updateProfile({ dailyGoalXp: Math.max(10, Math.round(value)) });
                }
              }}
              className={cn(inputClasses, "max-w-[10rem]")}
            />
          </div>
        </CardContent>
      </Card>

      {/* 2. Appearance & feedback */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance &amp; feedback</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <span className="text-sm font-medium">Theme</span>
            <div role="group" aria-label="Theme" className="flex flex-wrap gap-2">
              {THEME_OPTIONS.map((option) => {
                const active = state.profile.theme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateProfile({ theme: option.value })}
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      active
                        ? "border-primary bg-primary/12 text-primary-strong"
                        : "border-border bg-surface hover:bg-surface-muted",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Toggle
              id="sound"
              label="Sound effects"
              description="Play short sounds for correct and incorrect answers."
              checked={state.profile.sound}
              onChange={(value) => updateProfile({ sound: value })}
            />
            <Toggle
              id="reduced-motion"
              label="Reduce motion"
              description="Minimise animations and transitions across the app."
              checked={state.profile.reducedMotion}
              onChange={(value) => updateProfile({ reducedMotion: value })}
            />
            <Toggle
              id="review-reminders"
              label="Review reminders"
              description="Placeholder only — ExcelQuest does not send any notifications."
              checked={state.profile.reminderOptIn}
              onChange={(value) => updateProfile({ reminderOptIn: value })}
            />
          </div>
        </CardContent>
      </Card>

      {/* 3. Your data */}
      <Card>
        <CardHeader className="gap-2">
          <CardTitle>Your data</CardTitle>
          <CardDescription>
            Your progress is stored only in this browser (localStorage). It is never uploaded to a
            server. Back it up before clearing your browser data, or to move it to another device.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4" aria-hidden />
              Export backup
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" aria-hidden />
              Import backup
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportChange}
            />
          </div>

          {importMessage ? (
            <p
              role="status"
              className={cn(
                "flex items-center gap-1.5 text-sm",
                importMessage.tone === "success" ? "text-success" : "text-danger",
              )}
            >
              {importMessage.tone === "success" ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden />
              ) : (
                <AlertTriangle className="h-4 w-4" aria-hidden />
              )}
              {importMessage.text}
            </p>
          ) : null}

          <div className="border-t border-border pt-4">
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-danger">Really delete everything?</span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Yes, delete
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                Reset progress
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 4. About the simulator */}
      <Card>
        <CardHeader className="gap-2">
          <CardTitle>About the simulator</CardTitle>
          <CardDescription>
            ExcelQuest uses a restricted, in-browser practice simulator with a limited allowlist of
            spreadsheet functions. It is <strong>not Microsoft Excel</strong>, and results,
            formatting and edge cases may differ from the real application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground">Content version {CONTENT_VERSION}.</p>
        </CardContent>
      </Card>
    </div>
  );
}
