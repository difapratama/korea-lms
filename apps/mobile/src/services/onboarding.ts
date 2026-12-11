import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export type OnboardingProfile = {
  language: "id" | "en";
  name: string;
  level: "beginner" | "hangul" | "exam";
};

const key = "korea_lms_onboarding_v1";

export async function loadOnboarding(): Promise<OnboardingProfile | null> {
  const value = Platform.OS === "web"
    ? window.localStorage.getItem(key)
    : await SecureStore.getItemAsync(key);

  if (!value) return null;

  try {
    const profile = JSON.parse(value) as Partial<OnboardingProfile> | null;
    if (
      profile &&
      (profile.language === "id" || profile.language === "en") &&
      typeof profile.name === "string" && profile.name.trim() &&
      (profile.level === "beginner" || profile.level === "hangul" || profile.level === "exam")
    ) {
      return { language: profile.language, name: profile.name, level: profile.level };
    }
  } catch {
    // Data dari versi lama atau rusak: tampilkan onboarding kembali.
  }

  return null;
}

export async function saveOnboarding(profile: OnboardingProfile) {
  const value = JSON.stringify(profile);

  if (Platform.OS === "web") {
    window.localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}
