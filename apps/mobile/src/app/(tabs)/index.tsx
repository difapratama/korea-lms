import { useCallback, useContext, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";

import { OnboardingContext } from "@/components/onboarding";
import { CatalogStatus, CourseCard } from "@/components/study-catalog";
import { onboardingCopy } from "@/constants/onboarding";
import { learningApi } from "@/services/api";
import { useCourses } from "@/hooks/use-courses";
import { useAuth } from "@/contexts/AuthContext";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";
import type { ResumeLearning } from "@/types/progress";

export default function DashboardScreen() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const profile = useContext(OnboardingContext);
  const copy = onboardingCopy[profile?.language ?? "id"];
  const { user } = useAuth();
  const userId = user?.id;
  const { courses, loading, error, retry } = useCourses();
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
  const name = profile?.name ?? user?.name ?? "Siswa";
  const level = profile ? copy.recommendation[profile.level] : null;
  const firstCourse = courses[0];

  function openCourse(id: string) {
    router.push({ pathname: "/course/[id]", params: { id } });
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Buka profil. Hi, ${name}!`}
          onPress={() => router.navigate("/profile")}
          style={styles.identity}
        >
          <View style={styles.avatar}>
            <SymbolView
              name={{ ios: "person.fill", android: "person", web: "person" }}
              tintColor={colors.accent}
              size={23}
            />
          </View>
          <Text numberOfLines={1} style={styles.greeting}>Hi, {name}!</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/membership")}
          style={styles.membership}
        >
          <SymbolView
            name={{ ios: "crown.fill", android: "workspace_premium", web: "workspace_premium" }}
            tintColor="#563708"
            size={16}
          />
          <Text style={styles.membershipLabel}>Membership</Text>
        </Pressable>
      </View>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.hero}>
              <Text aria-hidden style={styles.heroArtwork}>한국어</Text>
              <Text style={styles.heroEyebrow}>{lastLesson ? "MATERI TERAKHIR" : "LANGKAH PERTAMA"}</Text>
              <Text accessibilityRole="header" style={styles.heroTitle}>
                {lastLesson ? "Lanjut belajar" : "Mulai belajar"}
              </Text>
              <Text style={styles.heroDescription}>
                {lastLesson?.lessonTitle ?? level?.[2] ?? "Pilih materi untuk memulai persiapanmu."}
              </Text>
              {lastLesson && <Text style={styles.heroMeta}>{lastLesson.courseTitle}</Text>}

              {lastLesson ? (
                lastLesson.isLocked ? (
                  <Text style={styles.heroNotice}>Akses Premium diperlukan</Text>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/lesson/[id]",
                        params: { id: lastLesson.lessonId },
                      })
                    }
                    style={styles.primary}
                  >
                    <Text style={styles.primaryLabel}>
                      {lastLesson.isCompleted ? "Buka kembali" : "Lanjutkan materi"} →
                    </Text>
                  </Pressable>
                )
              ) : firstCourse ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Buka kurikulum ${firstCourse.title}`}
                  onPress={() => openCourse(firstCourse.id)}
                  style={styles.primary}
                >
                  <Text style={styles.primaryLabel}>Buka kursus terbaru →</Text>
                </Pressable>
              ) : null}
            </View>

            {level && (
              <View style={styles.levelRow}>
                <View style={styles.levelMark}>
                  <Text style={styles.levelGlyph}>◎</Text>
                </View>
                <View style={styles.levelContent}>
                  <Text style={styles.levelLabel}>Level awal · penilaian mandiri</Text>
                  <Text style={styles.levelTitle}>{level[0]}</Text>
                </View>
              </View>
            )}

            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Materi belajar</Text>
              {!loading && !error && <Text style={styles.badge}>{courses.length} kursus</Text>}
            </View>
          </View>
        }
        ListEmptyComponent={
          <CatalogStatus loading={loading} error={error} retry={retry} />
        }
        renderItem={({ item, index }) => <CourseCard course={item} index={index} />}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 720,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
    gap: 10,
  },
  header: {
    gap: 20,
  },
  topBar: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 720,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  identity: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.muted,
  },
  greeting: { flexShrink: 1, fontSize: 18, color: colors.text, fontWeight: "800" },
  membership: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#DCAD4D",
    backgroundColor: "#F4CE73",
  },
  membershipLabel: { color: "#563708", fontSize: 13, fontWeight: "800" },
  hero: {
    overflow: "hidden",
    backgroundColor: "#173E32",
    borderRadius: 24,
    padding: 22,
    gap: 8,
  },
  heroArtwork: {
    position: "absolute",
    right: -18,
    bottom: -18,
    color: "#285245",
    fontWeight: "800",
    fontSize: 84,
  },
  heroEyebrow: { color: "#BCE3BF", fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  heroTitle: { color: "#FFFFFF", fontSize: 28, fontWeight: "800" },
  heroDescription: { color: "#E5F1E7", fontSize: 16, lineHeight: 23 },
  heroMeta: { color: "#CADFD2", fontSize: 13 },
  heroNotice: { color: "#FFE0A6", fontWeight: "600", marginTop: 6 },
  primary: {
    alignSelf: "flex-start",
    minHeight: 46,
    justifyContent: "center",
    backgroundColor: "#D9F2AB",
    borderRadius: 12,
    marginTop: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  primaryLabel: { color: "#17362D", fontWeight: "800" },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.muted,
    borderRadius: 17,
    padding: 12,
  },
  levelMark: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  levelGlyph: { color: colors.accent, fontSize: 23, fontWeight: "700" },
  levelContent: { flex: 1, gap: 3 },
  levelLabel: { fontSize: 12, color: colors.secondary },
  levelTitle: { color: colors.text, fontSize: 15, fontWeight: "800" },
  section: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  sectionTitle: { fontSize: 22, color: colors.text, fontWeight: "800" },
  badge: { color: colors.secondary, fontSize: 12, fontWeight: "600" },
});
