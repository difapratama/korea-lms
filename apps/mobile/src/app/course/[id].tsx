import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";

import { useAuth } from "../../contexts/AuthContext";
import { learningApi } from "../../services/api";

import type { Course, CourseModule } from "../../types/learning";

import type { CourseProgress } from "../../types/progress";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

export default function CourseDetailScreen() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const { user } = useAuth();
  const userId = user?.id;

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [progress, setProgress] = useState<CourseProgress | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadData() {
        if (!id) {
          if (active) {
            setError("ID course tidak ditemukan");
            setLoading(false);
          }
          return;
        }

        setLoading(true);
        setError(null);

        try {
          // Data course dan modul
          const [courseData, moduleData] = await Promise.all([
            learningApi.getCourse(id),
            learningApi.getModules(id),
          ]);

          if (!active) return;

          setCourse(courseData);
          setModules(moduleData);

          // Progress hanya untuk siswa login
          if (userId) {
            try {
              const progressData = await learningApi.getCourseProgress(id);

              if (active) {
                setProgress(progressData);
              }
            } catch (progressError) {
              console.warn("Gagal mengambil progress:", progressError);

              if (active) setProgress(null);
            }
          } else {
            setProgress(null);
          }
        } catch (err) {
          if (active) {
            setError(
              err instanceof Error ? err.message : "Gagal memuat course",
            );
          }
        } finally {
          if (active) setLoading(false);
        }
      }

      loadData();

      return () => {
        active = false;
      };
      // Tombol Coba Lagi memuat ulang data meski layar tetap fokus.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, userId, reloadKey]),
  );

  // Semua hooks harus berada sebelum conditional return.

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.description}>Memuat materi kursus...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => setReloadKey((v) => v + 1)}
        >
          <Text style={styles.buttonText}>Coba Lagi</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>{course?.title}</Text>

      <Text style={styles.description}>{course?.description}</Text>

      {/* COURSE PROGRESS */}

      {/* COURSE PROGRESS */}
      {user && progress && (
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Progres Belajar Saya</Text>

          {/* PROGRESS GRATIS */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Materi Gratis</Text>

              <Text style={styles.freePercent}>
                {progress.freeProgress.percentage}%
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(
                      0,
                      Math.min(100, progress.freeProgress.percentage),
                    )}%`,
                    backgroundColor: colors.accent,
                  },
                ]}
              />
            </View>

            <Text style={styles.progressDescription}>
              {progress.freeProgress.completedLessons} dari{" "}
              {progress.freeProgress.totalLessons} materi gratis selesai
            </Text>
          </View>

          {/* PROGRESS KESELURUHAN */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Keseluruhan Kursus</Text>

              <Text style={styles.overallPercent}>
                {progress.overallProgress.percentage}%
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(
                      0,
                      Math.min(100, progress.overallProgress.percentage),
                    )}%`,
                    backgroundColor: colors.accent,
                  },
                ]}
              />
            </View>

            <Text style={styles.progressDescription}>
              {progress.overallProgress.completedLessons} dari{" "}
              {progress.overallProgress.totalLessons} total materi selesai
            </Text>
          </View>
        </View>
      )}

      {!user && (
        <Pressable
          style={styles.loginCard}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.loginText}>
            Login untuk menyimpan progres belajar →
          </Text>
        </Pressable>
      )}

      {/* MODULE LIST */}
      <Text style={styles.sectionTitle}>Daftar Materi</Text>

      {modules.length === 0 && (
        <Text style={styles.emptyText}>Belum ada modul pembelajaran.</Text>
      )}

      {modules.map((module, moduleIndex) => (
        <View key={module.id} style={styles.moduleCard}>
          <Text style={styles.moduleTitle}>
            Bab {moduleIndex + 1}: {module.title}
          </Text>

          {module.lessons.length === 0 && (
            <Text style={styles.emptyText}>Belum ada pelajaran.</Text>
          )}

          {module.lessons.map((lesson, lessonIndex) => (
            <Pressable
              key={lesson.id}
              style={styles.lessonRow}
              onPress={() =>
                router.push({
                  pathname: "/lesson/[id]",
                  params: { id: lesson.id },
                })
              }
            >
              <View style={styles.lessonInfo}>
                <Text style={styles.lessonTitle}>
                  {lessonIndex + 1}. {lesson.title}
                </Text>

                <Text style={styles.lessonType}>{lesson.type}</Text>
              </View>

              <Text
                style={[
                  styles.accessLabel,
                  !lesson.isFree && styles.premiumLabel,
                ]}
              >
                {lesson.isFree ? "GRATIS →" : "🔒 PREMIUM"}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingBottom: 50,
    gap: 16,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 14,
  },

  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
  },

  description: {
    fontSize: 14,
    color: colors.secondary,
    lineHeight: 22,
  },

  progressCard: {
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    gap: 12,
  },

  progressTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },

  progressPercent: {
    fontSize: 30,
    fontWeight: "700",
    color: colors.accent,
  },

  progressTrack: {
    height: 10,
    borderRadius: 10,
    backgroundColor: colors.track,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: colors.accent,
    borderRadius: 10,
  },

  progressDescription: {
    fontSize: 13,
    color: colors.secondary,
  },

  loginCard: {
    padding: 16,
    backgroundColor: colors.muted,
    borderRadius: 12,
  },

  loginText: {
    color: colors.accent,
    fontWeight: "600",
    textAlign: "center",
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: colors.text,
    marginTop: 8,
  },

  moduleCard: {
    backgroundColor: colors.surface,
    padding: 18,
    borderRadius: 16,
  },

  moduleTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 12,
  },

  lessonRow: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  lessonInfo: {
    flex: 1,
  },

  lessonTitle: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.text,
  },

  lessonType: {
    fontSize: 12,
    color: colors.secondary,
    marginTop: 5,
  },

  accessLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.accent,
  },

  premiumLabel: {
    color: colors.warning,
  },

  emptyText: {
    color: colors.secondary,
    paddingVertical: 12,
  },

  errorText: {
    color: colors.danger,
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: colors.button,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
  },

  buttonText: {
    color: colors.onButton,
    fontWeight: "700",
  },

  progressSection: {
    gap: 10,
    paddingVertical: 10,
  },

  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  progressLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },

  freePercent: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.accent,
  },

  overallPercent: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.accent,
  },
});
