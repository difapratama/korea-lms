import { Stack, useLocalSearchParams } from "expo-router";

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
      <TabEmptyState
        title={content?.title ?? "Kategori tidak ditemukan"}
        description={content?.status ?? "Kembali ke tab Study untuk memilih kategori lain."}
      />
    </>
  );
}
