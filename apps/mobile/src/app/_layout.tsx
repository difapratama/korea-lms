import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Image, Platform, StyleSheet, View } from "react-native";

import { Onboarding, OnboardingContext } from "../components/onboarding";
import { AuthProvider } from "../contexts/AuthContext";
import { AppearanceProvider, useAppearance } from "../contexts/AppearanceContext";
import { loadOnboarding, type OnboardingProfile } from "../services/onboarding";

if (Platform.OS !== "web") {
  void SplashScreen.preventAutoHideAsync();
}

export default function RootLayout() {
  return (
    <AppearanceProvider>
      <AppLayout />
    </AppearanceProvider>
  );
}

function AppLayout() {
  const { colors, isDark } = useAppearance();
  const [profile, setProfile] = useState<OnboardingProfile | null | undefined>(undefined);

  useEffect(() => {
    let active = true;

    async function restoreProfile() {
      try {
        const savedProfile = await loadOnboarding();
        if (active) setProfile(savedProfile);
      } catch {
        if (active) setProfile(null);
      }
    }

    void restoreProfile();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (profile !== undefined && Platform.OS !== "web") {
      SplashScreen.hide();
    }
  }, [profile]);

  const navigationTheme = isDark ? DarkTheme : DefaultTheme;
  const theme = {
    ...navigationTheme,
    colors: {
      ...navigationTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.accent,
    },
  };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={isDark ? "light" : "dark"} />
      {profile === undefined ? (
        <View style={styles.loading}>
          <Image
            accessibilityLabel="Logo Sarang"
            source={require("../../assets/images/sarang-splash.png")}
            style={styles.splashImage}
            resizeMode="contain"
          />
        </View>
      ) : profile === null ? (
        <Onboarding onComplete={setProfile} />
      ) : (
        <OnboardingContext.Provider value={profile}>
          <AuthProvider>
            <Stack
              screenOptions={{
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                contentStyle: { backgroundColor: colors.background },
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="login" options={{ title: "Login" }} />
              <Stack.Screen name="register" options={{ title: "Daftar Akun" }} />
              <Stack.Screen name="membership" options={{ title: "Membership" }} />
              <Stack.Screen name="study-topic/[topic]" options={{ title: "Study" }} />
              <Stack.Screen name="course/[id]" options={{ title: "Kurikulum" }} />
              <Stack.Screen name="lesson/[id]" options={{ title: "Pelajaran" }} />
            </Stack>
          </AuthProvider>
        </OnboardingContext.Provider>
      )}
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
  splashImage: { width: 176, height: 176 },
});
