import { Stack, useLocalSearchParams } from "expo-router";

import { ListeningPractice } from "@/components/listening-practice";
import { TabEmptyState } from "@/components/tab-empty-state";
import { studyTopics } from "@/constants/study-topics";

export default function StudyTopicScreen() {
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const content = Object.hasOwn(studyTopics, topic)
    ? studyTopics[topic as keyof typeof studyTopics]
    : null;

  return (
    <>
      <Stack.Screen options={{ title: content?.title ?? "Study" }} />
      {topic === "listening" ? (
        <ListeningPractice />
      ) : (
        <TabEmptyState
          title={content?.title ?? "Kategori tidak ditemukan"}
          description={content && "status" in content && typeof content.status === "string"
            ? content.status
            : "Kembali ke tab Study untuk memilih kategori lain."}
        />
      )}
    </>
  );
}
