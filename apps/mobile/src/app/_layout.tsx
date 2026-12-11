import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";

import { Onboarding, OnboardingContext } from "../components/onboarding";
import { AuthProvider } from "../contexts/AuthContext";
import { loadOnboarding, type OnboardingProfile } from "../services/onboarding";

export default function RootLayout() {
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

  if (profile === undefined) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#153C68" size="large" />
      </View>
    );
  }

  if (profile === null) return <Onboarding onComplete={setProfile} />;

  return (
    <OnboardingContext.Provider value={profile}>
      <AuthProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#FFFFFF",
            },
            headerTintColor: "#153C68",
            contentStyle: {
              backgroundColor: "#F6F8FC",
            },
          }}
        >
          <Stack.Screen name="index" options={{ title: "Korea LMS" }} />
          <Stack.Screen name="login" options={{ title: "Login" }} />
          <Stack.Screen name="register" options={{ title: "Daftar Akun" }} />
          <Stack.Screen name="profile" options={{ title: "Profil Saya" }} />
          <Stack.Screen name="course/[id]" options={{ title: "Kurikulum" }} />
          <Stack.Screen name="lesson/[id]" options={{ title: "Pelajaran" }} />
        </Stack>
      </AuthProvider>
    </OnboardingContext.Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", backgroundColor: "#F6F8FC" },
});
