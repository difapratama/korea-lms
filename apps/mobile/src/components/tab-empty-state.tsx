import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

export function TabEmptyState({ title, description }: { title: string; description: string }) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20 },
  card: { padding: 20, gap: 8, borderRadius: 16, backgroundColor: colors.muted },
  title: { color: colors.text, fontSize: 22, fontWeight: "800" },
  description: { color: colors.secondary, fontSize: 15, lineHeight: 22 },
});
