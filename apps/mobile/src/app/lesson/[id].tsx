import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { router, useFocusEffect, useLocalSearchParams } from "expo-router";

import { useAuth } from "../../contexts/AuthContext";
import { ApiError, learningApi } from "../../services/api";

import type { LessonDetail } from "../../types/learning";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

export default function LessonDetailScreen() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams<{ id: string }>();

  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;

  const [lesson, setLesson] = useState<LessonDetail | null>(null);

  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Ambil ulang materi ketika screen mendapat fokus.
  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadLesson() {
        if (authLoading) return;

        if (!id) {
          setError("ID lesson tidak ditemukan");
          setLoading(false);
          return;
        }

        setLoading(true);
        setError(null);
        setLocked(false);
        setLesson(null);
        setCompleted(false);

        try {
          // Mengambil materi menggunakan JWT jika tersedia.
          const data = await learningApi.getLesson(id);

          if (!active) return;

          setLesson(data);

          // Progress hanya disimpan untuk user login.
          if (userId) {
            try {
              const progress = await learningApi.visitLesson(id);

              if (active) {
                setCompleted(progress.isCompleted);
              }
            } catch (progressError) {
              console.warn("Gagal mencatat kunjungan:", progressError);
            }
          }
        } catch (err) {
          if (!active) return;

          if (err instanceof ApiError && err.status === 403) {
            setLocked(true);
          } else {
            setError(
              err instanceof Error ? err.message : "Gagal memuat lesson",
            );
          }
        } finally {
          if (active) setLoading(false);
        }
      }

      loadLesson();

      return () => {
        active = false;
      };
      // Tombol Coba Lagi memuat ulang data meski layar tetap fokus.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, userId, authLoading, reloadKey]),
  );

  async function handleComplete() {
    if (!id || !user || completed || saving) return;

    setSaving(true);

    try {
      const result = await learningApi.completeLesson(id);

      setCompleted(result.isCompleted);

      Alert.alert("Berhasil! 🎉", "Pelajaran sudah ditandai selesai.");
    } catch (err) {
      Alert.alert(
        "Gagal menyimpan progres",
        err instanceof Error ? err.message : "Silakan coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleOpenMedia() {
    if (!lesson?.mediaUrl) return;

    try {
      const supported = await Linking.canOpenURL(lesson.mediaUrl);

      if (!supported) {
        Alert.alert(
          "Media tidak didukung",
          "URL media tidak dapat dibuka pada perangkat ini.",
        );
        return;
      }

      await Linking.openURL(lesson.mediaUrl);
    } catch {
      Alert.alert("Gagal membuka media", "Silakan coba lagi.");
    }
  }

  // Semua hooks sudah berada sebelum conditional return.

  if (loading || authLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Memuat pelajaran...</Text>
      </View>
    );
  }

  if (locked) {
    return (
      <View style={styles.center}>
        <Text style={styles.lockIcon}>🔒</Text>

        <Text style={styles.title}>Materi Premium</Text>

        <Text style={styles.description}>
          {user
            ? "Akun kamu belum memiliki akses Premium aktif."
            : "Silakan login untuk membuka materi Premium."}
        </Text>

        {!user ? (
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/login")}
          >
            <Text style={styles.primaryButtonText}>Login Sekarang</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/profile")}
          >
            <Text style={styles.primaryButtonText}>Lihat Profil</Text>
          </Pressable>
        )}

        <Pressable style={styles.secondaryButton} onPress={() => router.back()}>
          <Text style={styles.secondaryButtonText}>Kembali ke Kurikulum</Text>
        </Pressable>
      </View>
    );
  }

  if (error || !lesson) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          {error ?? "Lesson tidak ditemukan"}
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => setReloadKey((value) => value + 1)}
        >
          <Text style={styles.primaryButtonText}>Coba Lagi</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.label}>MATERI PEMBELAJARAN</Text>

      <Text style={styles.title}>{lesson.title}</Text>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          {lesson.isFree ? "GRATIS" : "PREMIUM"}
        </Text>
      </View>

      {/* MATERI TEKS */}
      <View style={styles.card}>
        <Text style={styles.contentText}>
          {lesson.content ?? "Belum ada materi teks."}
        </Text>
      </View>

      {/* MEDIA */}
      {lesson.mediaUrl && (
        <Pressable style={styles.mediaButton} onPress={handleOpenMedia}>
          <Text style={styles.mediaButtonText}>▶ Buka Media Pembelajaran</Text>
        </Pressable>
      )}

      {/* PROGRESS */}
      <View style={styles.progressCard}>
        <Text style={styles.progressTitle}>Progres Belajar</Text>

        {user ? (
          <>
            <Text style={styles.progressDescription}>
              {completed
                ? "Pelajaran ini sudah kamu selesaikan."
                : "Sudah memahami materi? Tandai sebagai selesai."}
            </Text>

            <Pressable
              style={[
                styles.completeButton,
                completed && styles.completedButton,
              ]}
              onPress={handleComplete}
              disabled={completed || saving}
            >
              {saving ? (
              <ActivityIndicator color={colors.onButton} />
              ) : (
              <Text style={[styles.completeButtonText, completed && { color: colors.text }]}>
                  {completed ? "✓ Pelajaran Selesai" : "✓ Tandai Selesai"}
                </Text>
              )}
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.progressDescription}>
              Login untuk menyimpan progres belajarmu.
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={() => router.push("/login")}
            >
              <Text style={styles.primaryButtonText}>Login Sekarang</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  contentContainer: {
    padding: 20,
    paddingBottom: 60,
    gap: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 28,
    gap: 16,
    backgroundColor: colors.background,
  },

  loadingText: {
    fontSize: 14,
    color: colors.secondary,
  },

  label: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.accent,
    letterSpacing: 1,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
    lineHeight: 33,
  },

  description: {
    fontSize: 14,
    color: colors.secondary,
    textAlign: "center",
    lineHeight: 22,
  },

  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.muted,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accent,
  },

  card: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    elevation: 1,
  },

  contentText: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 29,
  },

  mediaButton: {
    backgroundColor: colors.button,
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },

  mediaButtonText: {
    color: colors.onButton,
    fontWeight: "700",
  },

  progressCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    gap: 14,
  },

  progressTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },

  progressDescription: {
    fontSize: 14,
    color: colors.secondary,
    lineHeight: 21,
  },

  completeButton: {
    backgroundColor: colors.button,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },

  completedButton: {
    backgroundColor: colors.muted,
  },

  completeButtonText: {
    color: colors.onButton,
    fontSize: 15,
    fontWeight: "700",
  },

  primaryButton: {
    backgroundColor: colors.button,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    minWidth: 180,
  },

  primaryButtonText: {
    color: colors.onButton,
    fontWeight: "700",
  },

  secondaryButton: {
    padding: 12,
  },

  secondaryButtonText: {
    color: colors.accent,
    fontWeight: "600",
  },

  lockIcon: {
    fontSize: 48,
  },

  errorText: {
    fontSize: 14,
    color: colors.danger,
    textAlign: "center",
    lineHeight: 22,
  },
});
