import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../contexts/AuthContext";

import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

export default function LoginScreen() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert("Validasi", "Isi email dan password.");
      return;
    }

    setSubmitting(true);

    try {
      await login(email.trim(), password);
      router.replace("/");
    } catch (error) {
      Alert.alert(
        "Login gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Selamat Datang 🇰🇷</Text>
      <Text style={styles.subtitle}>
        Masuk untuk melanjutkan belajar bahasa Korea
      </Text>

      <TextInput
        placeholderTextColor={colors.secondary}
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />

      <TextInput
        placeholderTextColor={colors.secondary}
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="password"
      />

      <Pressable
        style={styles.button}
        disabled={submitting}
        onPress={handleLogin}
      >
        {submitting ? (
          <ActivityIndicator color={colors.onButton} />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.push("/register")}>
        <Text style={styles.link}>Belum punya akun? Daftar sekarang</Text>
      </Pressable>
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    marginTop: 10,
    marginBottom: 30,
    color: colors.secondary,
    lineHeight: 22,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    padding: 16,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  button: {
    backgroundColor: colors.button,
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: colors.onButton,
    fontWeight: "700",
  },
  link: {
    marginTop: 24,
    textAlign: "center",
    color: colors.accent,
  },
});
