import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useIsFocused } from "expo-router";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useAppearance, type AppColors } from "@/contexts/AppearanceContext";
import { ApiError, listeningApi } from "@/services/api";
import type { ListeningAnswer, ListeningQuestion } from "@/types/listening";

const pageSize = 20;
const letters = ["A", "B", "C", "D"];

type QuestionPage =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; questions: ListeningQuestion[]; hasMore: boolean };

export function ListeningPractice() {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [offset, setOffset] = useState(0);
  const [index, setIndex] = useState(0);
  const [reload, setReload] = useState(0);
  const [page, setPage] = useState<QuestionPage>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function loadPage() {
      try {
        const questions = await listeningApi.getQuestions(offset, pageSize + 1, controller.signal);
        if (!controller.signal.aborted) {
          setPage({ status: "ready", questions: questions.slice(0, pageSize), hasMore: questions.length > pageSize });
        }
      } catch {
        if (!controller.signal.aborted) setPage({ status: "error" });
      }
    }

    void loadPage();
    return () => controller.abort();
  }, [offset, reload]);

  function load(offsetToLoad: number) {
    setPage({ status: "loading" });
    setIndex(0);
    setOffset(offsetToLoad);
    setReload((value) => value + 1);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function nextQuestion() {
    if (page.status !== "ready") return;
    if (index === page.questions.length - 1 && page.hasMore) {
      load(offset + pageSize);
      return;
    }
    setIndex(index + 1);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  const question = page.status === "ready" ? page.questions[index] : undefined;

  return (
    <ScrollView ref={scroll} style={styles.screen} contentContainerStyle={styles.content}>
      {page.status === "loading" && <ActivityIndicator color={colors.accent} accessibilityLabel="Memuat soal" />}
      {page.status === "error" && (
        <View style={styles.card}>
          <Text accessibilityRole="alert" style={styles.error}>Soal gagal dimuat. Periksa koneksi lalu coba lagi.</Text>
          <PracticeButton label="Coba lagi" onPress={() => load(offset)} />
        </View>
      )}
      {page.status === "ready" && (question ? (
        <QuestionCard
          key={`${offset + index}:${question.id}:${question.revision}`}
          question={question}
          number={offset + index + 1}
          last={!page.hasMore && index === page.questions.length - 1}
          onNext={nextQuestion}
          onReload={() => load(0)}
        />
      ) : (
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.title}>
            {offset + index === 0 ? "Belum ada soal Listening" : "Latihan selesai"}
          </Text>
          <Text style={styles.description}>
            {offset + index === 0 ? "Soal akan tampil setelah diterbitkan." : "Kamu sudah sampai di akhir latihan Listening."}
          </Text>
          <PracticeButton label={offset + index === 0 ? "Muat ulang" : "Latihan lagi"} onPress={() => load(0)} />
        </View>
      ))}
    </ScrollView>
  );
}

function QuestionCard({ question, number, last, onNext, onReload }: {
  question: ListeningQuestion;
  number: number;
  last: boolean;
  onNext: () => void;
  onReload: () => void;
}) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const focused = useIsFocused();
  const [selected, setSelected] = useState<number | null>(null);
  const [answer, setAnswer] = useState<ListeningAnswer | null>(null);
  const submitting = useRef(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<"stale" | "network" | null>(null);
  const duration = question.durationSeconds ?? null;
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(duration);
  const expired = remaining === 0;
  const locked = sending || !!answer || expired || error === "stale";

  useEffect(() => {
    if (deadline === null || answer || error === "stale") return;

    function updateClock(endsAt: number) {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(seconds);
      return seconds;
    }

    if (!updateClock(deadline)) return;
    const interval = setInterval(() => {
      if (updateClock(deadline) === 0) clearInterval(interval);
    }, 250);
    return () => clearInterval(interval);
  }, [deadline, answer, error]);

  function startQuestion() {
    if (duration !== null && deadline === null) setDeadline(Date.now() + duration * 1000);
  }

  async function submit() {
    if (selected === null || answer || submitting.current) return;
    if (deadline !== null && Date.now() >= deadline) {
      setRemaining(0);
      return;
    }

    submitting.current = true;
    setSending(true);
    setError(null);
    try {
      setAnswer(await listeningApi.submitAnswer(question, selected));
    } catch (error) {
      setError(error instanceof ApiError && (error.status === 404 || error.status === 409) ? "stale" : "network");
    } finally {
      submitting.current = false;
      setSending(false);
    }
  }

  if (duration !== null && deadline === null) {
    return (
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>Soal {number}</Text>
        <Text style={styles.description}>Kamu punya {duration} detik untuk mendengarkan audio dan mengirim jawaban. Waktu mulai saat kamu menekan Mulai soal.</Text>
        <PracticeButton label="Mulai soal" onPress={startQuestion} />
      </View>
    );
  }

  const countdown = remaining === null ? null : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <View style={styles.card}>
      <Text style={styles.description}>Soal {number}</Text>
      {countdown !== null && !answer && error !== "stale" && (
        <Text style={expired ? styles.error : styles.description}>Sisa waktu: {countdown}</Text>
      )}
      <Text accessibilityRole="header" style={styles.title}>{question.prompt}</Text>
      {focused && (!expired || !!answer) && <ListeningAudio url={question.audioUrl} />}
      <View style={styles.options}>
        {question.options.map((option, index) => {
          const chosen = selected === index;
          const correct = answer?.correctIndex === index;
          const incorrect = chosen && answer?.isCorrect === false;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: chosen, disabled: locked }}
              disabled={locked}
              onPress={() => setSelected(index)}
              style={[styles.option, (chosen || correct) && styles.selected, incorrect && styles.incorrect]}
            >
              <Text style={styles.optionText}>{letters[index]}. {option}</Text>
              {correct && <Text style={styles.correctText}>Jawaban benar</Text>}
              {incorrect && <Text style={styles.error}>Jawabanmu</Text>}
            </Pressable>
          );
        })}
      </View>
      {answer ? (
        <>
          <View accessibilityLiveRegion="polite" style={styles.feedback}>
            <Text style={answer.isCorrect ? styles.correctText : styles.error}>
              {answer.isCorrect ? "Jawaban benar" : `Jawaban salah. Kuncinya ${letters[answer.correctIndex]}.`}
            </Text>
            {answer.transcript && (
              <View>
                <Text style={styles.optionText}>Transkrip</Text>
                <Text selectable style={styles.description}>{answer.transcript}</Text>
              </View>
            )}
            <View>
              <Text style={styles.optionText}>Pembahasan</Text>
              <Text style={styles.description}>{answer.explanation}</Text>
            </View>
          </View>
          <PracticeButton label={last ? "Selesai" : "Soal berikutnya"} onPress={onNext} />
        </>
      ) : error === "stale" ? (
        <>
          <Text accessibilityRole="alert" style={styles.error}>Soal sudah berubah atau tidak tersedia. Muat ulang latihan untuk melihat soal terbaru.</Text>
          <PracticeButton label="Muat ulang latihan" onPress={onReload} />
        </>
      ) : expired && !sending ? (
        <>
          <Text accessibilityRole="alert" style={styles.error}>
            {error === "network" ? "Jawaban gagal dikirim sebelum waktu habis." : "Waktu habis. Soal ini dilewati."}
          </Text>
          <PracticeButton label={last ? "Selesai" : "Soal berikutnya"} onPress={onNext} />
        </>
      ) : (
        <>
          {error && <Text accessibilityRole="alert" style={styles.error}>Jawaban gagal dikirim. Silakan coba lagi.</Text>}
          <PracticeButton label={sending ? "Memeriksa…" : "Periksa jawaban"} disabled={selected === null || locked} onPress={submit} />
        </>
      )}
    </View>
  );
}

function ListeningAudio({ url }: { url: string }) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);
  const player = useAudioPlayer(url);
  const status = useAudioPlayerStatus(player);
  const [seekFailed, setSeekFailed] = useState(false);
  const ended = status.didJustFinish || status.playbackState === "ended"
    || (status.duration > 0 && status.currentTime >= status.duration);

  useEffect(() => {
    if (Platform.OS === "ios") {
      void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {
        // Pemutaran tetap tersedia jika perangkat menolak perubahan mode audio.
      });
    }
  }, []);

  async function togglePlayback() {
    try {
      if (status.playing) {
        player.pause();
        return;
      }
      if (status.error || seekFailed) {
        setSeekFailed(false);
        player.replace(url);
      } else if (ended && Platform.OS !== "web") {
        await player.seekTo(0);
      }
      // Browser memulai ulang audio yang sudah selesai saat play() dipanggil.
      player.play();
    } catch {
      setSeekFailed(true);
    }
  }

  const failed = !!status.error || seekFailed;
  const label = failed ? "Coba putar lagi" : status.playing ? "Jeda audio" : ended ? "Putar ulang" : "Putar audio";

  return (
    <View style={styles.feedback}>
      <PracticeButton label={label} onPress={togglePlayback} />
      {failed ? (
        <Text accessibilityRole="alert" style={styles.error}>Audio gagal diputar. Periksa koneksi atau coba lagi.</Text>
      ) : status.isBuffering ? (
        <Text accessibilityLiveRegion="polite" style={styles.description}>Memuat audio…</Text>
      ) : null}
    </View>
  );
}

function PracticeButton({ label, onPress, disabled = false }: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useAppearance();
  const styles = createStyles(colors);

  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors: AppColors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { width: "100%", maxWidth: 720, alignSelf: "center", padding: 20, paddingBottom: 40 },
  card: { padding: 16, gap: 14, borderRadius: 16, backgroundColor: colors.surface },
  title: { color: colors.text, fontSize: 22, lineHeight: 29, fontWeight: "800" },
  description: { color: colors.secondary, fontSize: 15, lineHeight: 22 },
  options: { gap: 8 },
  option: { padding: 12, minHeight: 48, gap: 4, justifyContent: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 12 },
  selected: { backgroundColor: colors.muted, borderColor: colors.accent },
  incorrect: { borderColor: colors.danger },
  optionText: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: "600" },
  feedback: { padding: 12, gap: 8, borderRadius: 12, backgroundColor: colors.muted },
  correctText: { color: colors.accent, fontWeight: "700", fontSize: 15 },
  error: { color: colors.danger, fontWeight: "700", fontSize: 15, lineHeight: 22 },
  button: { alignItems: "center", justifyContent: "center", minHeight: 48, padding: 12, backgroundColor: colors.button, borderRadius: 12 },
  buttonText: { color: colors.onButton, fontWeight: "700", fontSize: 15, textAlign: "center" },
  dimmed: { opacity: 0.6 },
});
