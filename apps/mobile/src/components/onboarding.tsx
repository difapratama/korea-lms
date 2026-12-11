import { createContext, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { levels, onboardingCopy } from "../constants/onboarding";
import { saveOnboarding, type OnboardingProfile } from "../services/onboarding";
import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";

const steps = ["intro", "overview", "language", "name", "placement"] as const;

export const OnboardingContext = createContext<OnboardingProfile | null>(null);

export function Onboarding({ onComplete }: {
  onComplete: (profile: OnboardingProfile) => void;
}) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const [stepIndex, setStepIndex] = useState(0);
  const [language, setLanguage] = useState<OnboardingProfile["language"]>("id");
  const [name, setName] = useState("");
  const [level, setLevel] = useState<OnboardingProfile["level"] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const copy = onboardingCopy[language];
  const step = steps[stepIndex];
  const [title, description] = copy[step];
  const canContinue = !saving && (step !== "name" || name.trim().length > 0)
    && (step !== "placement" || level !== null);

  async function advance() {
    if (!canContinue) return;
    if (step !== "placement") {
      setStepIndex(stepIndex + 1);
      return;
    }
    if (!level) return;

    const profile = { language, name: name.trim(), level };
    setSaving(true);
    setSaveFailed(false);
    try {
      await saveOnboarding(profile);
      onComplete(profile);
    } catch {
      setSaving(false);
      setSaveFailed(true);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.brand}>한글 · Korea LMS</Text>
          <Text style={styles.counter}>{stepIndex + 1} / {steps.length}</Text>
          <View style={styles.progress}>
            {steps.map((item, index) => (
              <View key={item} style={[styles.segment, index <= stepIndex && styles.filled]} />
            ))}
          </View>

          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>

          {step === "language" && (
            <View style={styles.options} accessibilityRole="radiogroup">
              <Choice label="Bahasa Indonesia" selected={language === "id"} onPress={() => setLanguage("id")} />
              <Choice label="English" selected={language === "en"} onPress={() => setLanguage("en")} />
            </View>
          )}

          {step === "name" && (
            <TextInput
              accessibilityLabel={copy.namePlaceholder}
              autoCapitalize="words"
              autoComplete="given-name"
              maxLength={60}
              onChangeText={setName}
              onSubmitEditing={advance}
              placeholder={copy.namePlaceholder}
              placeholderTextColor={colors.secondary}
              returnKeyType="next"
              style={styles.input}
              value={name}
            />
          )}

          {step === "placement" && (
            <View style={styles.options} accessibilityRole="radiogroup">
              {levels.map((option) => {
                const [label, detail] = copy.recommendation[option];
                return (
                  <Choice
                    key={option}
                    label={label}
                    detail={detail}
                    selected={level === option}
                    onPress={() => setLevel(option)}
                  />
                );
              })}
            </View>
          )}

          {saveFailed && <Text accessibilityRole="alert" style={styles.error}>{copy.saveError}</Text>}

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={!canContinue}
              onPress={advance}
              style={[styles.primary, !canContinue && styles.disabled]}
            >
              {saving ? <ActivityIndicator color={colors.onButton} /> : (
                <Text style={styles.primaryLabel}>{step === "placement" ? copy.finish : copy.next}</Text>
              )}
            </Pressable>
            {stepIndex > 0 && (
              <Pressable
                accessibilityRole="button"
                disabled={saving}
                onPress={() => {
                  setSaveFailed(false);
                  setStepIndex(stepIndex - 1);
                }}
                style={styles.back}
              >
                <Text style={styles.backLabel}>{copy.back}</Text>
              </Pressable>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Choice({ label, detail, selected, onPress }: {
  label: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.choice, selected && styles.selected]}
    >
      <Text style={styles.choiceLabel}>{label}</Text>
      {detail && <Text style={styles.description}>{detail}</Text>}
    </Pressable>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, padding: 24, width: "100%", maxWidth: 520, alignSelf: "center" },
  brand: { color: colors.text, fontWeight: "700", fontSize: 19 },
  counter: { color: colors.secondary, marginTop: 30 },
  progress: { flexDirection: "row", gap: 6, marginTop: 8, marginBottom: 28 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.track },
  filled: { backgroundColor: colors.accent },
  title: { color: colors.text, fontSize: 29, fontWeight: "700", marginBottom: 12 },
  description: { color: colors.secondary, fontSize: 16, lineHeight: 23 },
  options: { gap: 10, marginTop: 22 },
  choice: { padding: 15, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, gap: 4 },
  selected: { borderColor: colors.accent, backgroundColor: colors.muted },
  choiceLabel: { color: colors.text, fontSize: 16, fontWeight: "700" },
  input: { marginTop: 22, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, color: colors.text, fontSize: 16 },
  error: { color: colors.danger, marginTop: 12 },
  actions: { marginTop: "auto", paddingTop: 28, gap: 8 },
  primary: { minHeight: 50, justifyContent: "center", alignItems: "center", borderRadius: 12, backgroundColor: colors.button },
  disabled: { opacity: 0.65 },
  primaryLabel: { color: colors.onButton, fontSize: 16, fontWeight: "700" },
  back: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  backLabel: { color: colors.text, fontWeight: "600" },
});
