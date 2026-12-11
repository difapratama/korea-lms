import { router } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";

import type { Course } from "@/types/learning";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

export function CourseCard({ course, index }: { course: Course; index: number }) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: "/course/[id]", params: { id: course.id } })}
      style={styles.card}
    >
      <View style={styles.mark}>
        <Text style={styles.accent}>{String(index + 1).padStart(2, "0")}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{course.title}</Text>
        <Text numberOfLines={2} style={styles.description}>{course.description ?? "Materi bahasa Korea"}</Text>
      </View>
      <Text aria-hidden style={styles.arrow}>›</Text>
    </Pressable>
  );
}

export function CatalogStatus({ loading, error, retry }: {
  loading: boolean;
  error: string | null;
  retry: () => void;
}) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  return (
    <View style={styles.status}>
      {loading ? (
        <>
          <ActivityIndicator color={colors.accent} />
          <Text style={styles.description}>Memuat materi…</Text>
        </>
      ) : (
        <>
          <Text style={styles.title}>{error ? "Materi belum bisa dimuat" : "Belum ada materi"}</Text>
          <Text style={styles.description}>{error ?? "Kursus yang diterbitkan akan muncul di sini."}</Text>
          {error && (
            <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
              <Text style={styles.accent}>Coba lagi ↻</Text>
            </Pressable>
          )}
        </>
      )}
    </View>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  card: {
    flexDirection: "row", alignItems: "center", gap: 12, padding: 14,
    backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 16,
  },
  mark: {
    minWidth: 40, minHeight: 40, alignItems: "center", justifyContent: "center",
    paddingHorizontal: 5, borderRadius: 12, backgroundColor: colors.muted,
  },
  accent: { color: colors.accent, fontWeight: "800" },
  body: { flex: 1, gap: 3 },
  title: { fontSize: 16, fontWeight: "700", color: colors.text },
  description: { color: colors.secondary, lineHeight: 20 },
  arrow: { color: colors.accent, fontSize: 25 },
  status: {
    backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1,
    borderRadius: 16, padding: 20, alignItems: "flex-start", gap: 6,
  },
  retry: { paddingVertical: 10 },
});
