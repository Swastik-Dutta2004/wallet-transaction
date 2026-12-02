"use client";

import { useTheme } from "next-themes";
import type { ComponentProps } from "react";
import SwitchButton from "@/components/kokonutui/switch-button";

type ThemeSwitchProps = Omit<
  ComponentProps<typeof SwitchButton>,
  "theme" | "onThemeChange"
>;

export function ThemeSwitch(props: ThemeSwitchProps) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <SwitchButton
      {...props}
      onThemeChange={setTheme}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
