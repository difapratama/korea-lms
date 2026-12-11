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

export default function RegisterScreen() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleRegister() {
    if (name.trim().length < 2 || !email.trim() || password.length < 8) {
      Alert.alert(
        "Validasi",
        "Isi nama, email, dan password minimal 8 karakter.",
      );
      return;
    }

    setSubmitting(true);

    try {
      await register(name.trim(), email.trim(), password);
      router.replace("/");
    } catch (error) {
      Alert.alert(
        "Registrasi gagal",
        error instanceof Error ? error.message : "Terjadi kesalahan",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daftar Akun 🇰🇷</Text>

      <TextInput
        placeholderTextColor={colors.secondary}
        style={styles.input}
        placeholder="Nama lengkap"
        value={name}
        onChangeText={setName}
        autoComplete="name"
      />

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
        placeholder="Password (minimal 8 karakter)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        autoComplete="new-password"
      />

      <Pressable
        style={styles.button}
        onPress={handleRegister}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color={colors.onButton} />
        ) : (
          <Text style={styles.buttonText}>Buat Akun</Text>
        )}
      </Pressable>

      <Pressable onPress={() => router.replace("/login")}>
        <Text style={styles.link}>Sudah punya akun? Login</Text>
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
    marginBottom: 30,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: 14,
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
    color: colors.accent,
    textAlign: "center",
    marginTop: 24,
  },
});
