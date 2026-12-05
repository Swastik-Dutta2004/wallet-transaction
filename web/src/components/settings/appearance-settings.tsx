"use client";

import { Palette } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ThemeSwitch } from "@/components/theme-switch";

export function AppearanceSettings() {
  return (
    <Card id="appearance">
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Choose how the wallet looks on this device.</CardDescription>
      </CardHeader>

      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Palette className="size-4 text-muted-foreground" aria-hidden="true" />
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-muted-foreground">
                Light or dark mode.
              </p>
            </div>
          </div>

          <ThemeSwitch size="sm" />
        </div>
      </CardContent>
    </Card>
  );
}
