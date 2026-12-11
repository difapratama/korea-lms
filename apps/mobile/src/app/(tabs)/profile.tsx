import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { appearanceOptions, useAppearance, type AppColors } from "@/contexts/AppearanceContext";

const appearanceLabels = { system: "Sistem", light: "Terang", dark: "Gelap" };

export default function ProfileScreen() {
  const { user, loading, logout } = useAuth();
  const { colors, mode, setMode } = useAppearance();
  const styles = createStyles(colors);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogout() {
    setSubmitting(true);

    try {
      await logout();
      router.replace("/login");
    } catch {
      Alert.alert(
        "Perhatian",
        "Logout lokal selesai, tetapi status server perlu diperiksa.",
      );
      router.replace("/login");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil Saya</Text>

      <View style={styles.card}>
        {loading ? <ActivityIndicator color={colors.accent} /> : user ? (
          <>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.detail}>{user.email}</Text>
            <Text style={styles.detail}>Role: {user.role}</Text>
          </>
        ) : <Text style={styles.detail}>Masuk untuk menyimpan progres belajar.</Text>}
      </View>

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.name}>Tampilan</Text>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {appearanceOptions.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: mode === option }}
              onPress={() => setMode(option)}
              style={[styles.option, mode === option && styles.selected]}
            >
              <Text style={styles.optionLabel}>{appearanceLabels[option]}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {!loading && (
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          disabled={submitting}
          onPress={user ? handleLogout : () => router.push("/login")}
        >
          <Text style={styles.buttonText}>
            {user ? (submitting ? "Memproses..." : "Logout") : "Login"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: colors.background,
    justifyContent: "center",
    gap: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
  },
  card: {
    padding: 24,
    backgroundColor: colors.surface,
    borderRadius: 16,
    gap: 8,
  },
  name: {
    color: colors.text,
    fontSize: 21,
    fontWeight: "700",
  },
  detail: {
    fontSize: 14,
    color: colors.secondary,
  },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  selected: { backgroundColor: colors.muted, borderColor: colors.accent },
  optionLabel: { color: colors.text, fontWeight: "600" },
  button: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: colors.button,
    alignItems: "center",
  },
  buttonText: {
    color: colors.onButton,
    fontWeight: "700",
  },
});
