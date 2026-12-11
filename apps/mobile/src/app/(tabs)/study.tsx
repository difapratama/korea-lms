import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { CatalogStatus, CourseCard } from "@/components/study-catalog";
import { studyMenu } from "@/constants/study-topics";
import { useCourses } from "@/hooks/use-courses";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

export default function StudyScreen() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const { courses, loading, error, retry } = useCourses();
  const { width, fontScale } = useWindowDimensions();
  const singleColumn = width < 360 || fontScale > 1.3;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={courses}
      keyExtractor={(course) => course.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>Pilih cara belajarmu</Text>
          <Text style={styles.description}>Jelajahi materi dan latihan untuk persiapan EPS-TOPIK.</Text>

          <View style={styles.grid}>
            {studyMenu.map((item) => (
              <Pressable
                key={item.title}
                accessibilityRole="button"
                onPress={() => {
                  if (item.href) router.navigate(item.href);
                  else router.push({ pathname: "/study-topic/[topic]", params: { topic: item.topic } });
                }}
                style={({ pressed }) => [styles.tile, singleColumn && styles.fullWidth, pressed && styles.pressed]}
              >
                <View style={styles.icon}>
                  <SymbolView name={item.icon} tintColor={colors.accent} size={23} />
                </View>
                <Text style={styles.tileTitle}>{item.title}</Text>
                <Text style={styles.description}>{item.description}</Text>
              </Pressable>
            ))}
          </View>

          <Text accessibilityRole="header" style={styles.sectionTitle}>Katalog kursus</Text>
        </View>
      }
      ListEmptyComponent={<CatalogStatus loading={loading} error={error} retry={retry} />}
      renderItem={({ item, index }) => <CourseCard course={item} index={index} />}
    />
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, gap: 10 },
  header: { gap: 6, marginBottom: 8 },
  title: { color: colors.text, fontSize: 26, fontWeight: "800" },
  description: { color: colors.secondary, lineHeight: 21 },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: "4%", rowGap: 12, marginVertical: 12 },
  tile: {
    width: "48%", padding: 12, gap: 6, alignItems: "flex-start",
    backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 16,
  },
  fullWidth: { width: "100%" },
  pressed: { backgroundColor: colors.muted },
  icon: { backgroundColor: colors.muted, padding: 8, borderRadius: 11 },
  tileTitle: { color: colors.text, fontSize: 16, fontWeight: "800" },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: "800" },
});
