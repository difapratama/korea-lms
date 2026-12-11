import * as SecureStore from "expo-secure-store";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Platform } from "react-native";

import { useColorScheme } from "@/hooks/use-color-scheme";

export const appearanceOptions = ["system", "light", "dark"] as const;
type AppearanceMode = (typeof appearanceOptions)[number];

const light = {
  background: "#F5F7F2", surface: "#FFFFFF", muted: "#E8EFE6", border: "#DFE7DF",
  text: "#17362D", secondary: "#52675D", accent: "#245749", button: "#245749",
  onButton: "#FFFFFF", danger: "#B91C1C", warning: "#9A4D08", track: "#DAE5DB",
};
const dark: typeof light = {
  background: "#111B17", surface: "#1A2922", muted: "#24392D", border: "#354B3E",
  text: "#E7F3EA", secondary: "#B0C6B8", accent: "#A4D8AA", button: "#A4D8AA",
  onButton: "#13271A", danger: "#FFADAD", warning: "#FFD097", track: "#354B3E",
};

export type AppColors = typeof light;

const storageKey = "korea_lms_appearance";
const AppearanceContext = createContext<{
  mode: AppearanceMode;
  isDark: boolean;
  colors: AppColors;
  setMode: (mode: AppearanceMode) => void;
} | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, updateMode] = useState<AppearanceMode | null>(null);

  useEffect(() => {
    let active = true;

    async function restore() {
      let saved: string | null = null;
      try {
        saved = Platform.OS === "web"
          ? window.localStorage.getItem(storageKey)
          : await SecureStore.getItemAsync(storageKey);
      } catch {
        // Ikuti tema sistem jika penyimpanan tidak tersedia.
      }
      if (active) updateMode(saved === "dark" || saved === "light" ? saved : "system");
    }

    void restore();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!mode) return;

    async function persist(value: AppearanceMode) {
      try {
        if (Platform.OS === "web") window.localStorage.setItem(storageKey, value);
        else await SecureStore.setItemAsync(storageKey, value);
      } catch {
        // Pilihan tetap berlaku selama aplikasi terbuka.
      }
    }

    void persist(mode);
  }, [mode]);

  const isDark = mode === "dark" || ((mode === "system" || mode === null) && systemScheme === "dark");

  return (
    <AppearanceContext.Provider value={{ mode: mode ?? "system", isDark, colors: isDark ? dark : light, setMode: updateMode }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const value = useContext(AppearanceContext);
  if (!value) throw new Error("useAppearance harus digunakan di dalam AppearanceProvider");
  return value;
}
