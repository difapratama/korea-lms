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
import { useAuth } from "../contexts/AuthContext";

export default function ProfileScreen() {
  const { user, loading, logout } = useAuth();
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

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>Silakan login terlebih dahulu.</Text>
        <Pressable
          style={styles.button}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.buttonText}>Login</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil Saya</Text>

      <View style={styles.card}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.detail}>{user.email}</Text>
        <Text style={styles.detail}>Role: {user.role}</Text>
      </View>

      <Pressable
        style={styles.button}
        disabled={submitting}
        onPress={handleLogout}
      >
        <Text style={styles.buttonText}>
          {submitting ? "Memproses..." : "Logout"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#F6F8FC",
    justifyContent: "center",
    gap: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#153C68",
  },
  card: {
    padding: 24,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    gap: 8,
  },
  name: {
    fontSize: 21,
    fontWeight: "700",
  },
  detail: {
    fontSize: 14,
    color: "#64748B",
  },
  button: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#153C68",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});
