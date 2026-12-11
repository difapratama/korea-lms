import { useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";

import { OnboardingContext } from "../components/onboarding";
import { onboardingCopy } from "../constants/onboarding";
import { learningApi } from "../services/api";
import type { Course } from "../types/learning";
import { useAuth } from "@/contexts/AuthContext";
import type { ResumeLearning } from "../types/progress";

export default function CourseListScreen() {
  const profile = useContext(OnboardingContext);
  const copy = profile ? onboardingCopy[profile.language] : null;
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [resume, setResume] = useState<{
    userId: string;
    lesson: ResumeLearning;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;

      let active = true;

      async function loadResume(currentUserId: string) {
        try {
          const lesson = await learningApi.getResumeLearning();
          if (active) setResume(lesson ? { userId: currentUserId, lesson } : null);
        } catch {
          if (active) setResume(null);
        }
      }

      void loadResume(userId);

      return () => {
        active = false;
      };
    }, [userId]),
  );

  const lastLesson = resume && resume.userId === userId ? resume.lesson : null;

  useEffect(() => {
    let active = true;

    async function loadCourses() {
      setLoading(true);
      setError(null);

      try {
        const data = await learningApi.getCourses();
        if (active) setCourses(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Gagal memuat kursus");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCourses();

    return () => {
      active = false;
    };
  }, [reload]);

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={{ alignItems: "flex-end", marginBottom: 20 }}>
              {authLoading ? (
                <ActivityIndicator />
              ) : (
                <Pressable
                  onPress={() => router.push(user ? "/profile" : "/login")}
                >
                  <Text style={styles.link}>
                    {user ? `👤 ${user.name}` : "Login / Daftar"}
                  </Text>
                </Pressable>
              )}
            </View>

            {profile && copy && (
              <>
                <Text style={styles.heading}>{copy.greeting}, {profile.name}!</Text>
                {!lastLesson && (
                  <Text style={styles.subtitle}>{copy.recommendation[profile.level][2]}</Text>
                )}
              </>
            )}

            {lastLesson && (
              <View style={[styles.card, styles.resumeCard]}>
                <Text style={styles.courseTitle}>Lanjut Belajar</Text>
                <Text style={styles.description}>{lastLesson.courseTitle}</Text>
                <Text style={styles.description}>{lastLesson.lessonTitle}</Text>

                {lastLesson.isLocked ? (
                  <Text style={styles.description}>Akses Premium diperlukan.</Text>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/lesson/[id]",
                        params: { id: lastLesson.lessonId },
                      })
                    }
                  >
                    <Text style={styles.link}>
                      {lastLesson.isCompleted ? "Buka kembali materi" : "Lanjutkan materi"}
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#153C68" />
              <Text>Memuat kursus...</Text>
            </View>
          ) : (
            <Text>{error ?? "Belum ada kursus tersedia."}</Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/course/[id]",
                params: { id: item.id },
              })
            }
          >
            <Text style={styles.courseTitle}>{item.title}</Text>

            <Text style={styles.description}>
              {item.description ?? "Materi bahasa Korea"}
            </Text>

            <Text style={styles.link}>Lihat Kurikulum →</Text>
          </Pressable>
        )}
        ListFooterComponent={
          error ? (
            <Pressable onPress={() => setReload((n) => n + 1)}>
              <Text style={styles.link}>Coba lagi</Text>
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FC",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  list: {
    padding: 20,
    gap: 14,
  },
  header: {
    marginBottom: 12,
  },
  heading: {
    fontSize: 25,
    fontWeight: "700",
    color: "#153C68",
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: "#64748B",
    lineHeight: 21,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    elevation: 2,
  },
  resumeCard: {
    marginTop: 16,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  description: {
    marginTop: 8,
    color: "#64748B",
    lineHeight: 20,
  },
  link: {
    marginTop: 16,
    fontWeight: "600",
    color: "#2563EB",
  },
});
