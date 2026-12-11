import type { SymbolViewProps } from "expo-symbols";

export const studyTopics = {
  reading: { title: "Reading", description: "Latihan membaca soal dan teks Korea.", status: "Latihan membaca belum tersedia." },
  listening: { title: "Listening", description: "Latihan menyimak percakapan Korea.", status: "Soal dan audio latihan menyimak belum tersedia." },
  vocabulary: { title: "Vocabulary", description: "Pelajari kosakata berdasarkan topik.", status: "Daftar kosakata per topik belum tersedia." },
  "mock-test": { title: "Mock test", description: "Simulasi ujian EPS-TOPIK.", status: "Paket simulasi ujian dan penilaian belum tersedia." },
};

export const studyMenu = [
  { title: "Textbook", description: "Buku belajar EPS-TOPIK.", href: "/textboox", icon: { ios: "book", android: "menu_book", web: "menu_book" } },
  { title: "Mistakes", description: "Tinjau jawaban yang salah.", href: "/mistakes", icon: { ios: "arrow.counterclockwise", android: "history", web: "history" } },
  { ...studyTopics.reading, topic: "reading", icon: { ios: "doc.text", android: "description", web: "description" } },
  { ...studyTopics.listening, topic: "listening", icon: { ios: "headphones", android: "headphones", web: "headphones" } },
  { ...studyTopics.vocabulary, topic: "vocabulary", icon: { ios: "text.book.closed", android: "translate", web: "translate" } },
  { ...studyTopics["mock-test"], topic: "mock-test", icon: { ios: "checklist", android: "assignment", web: "assignment" } },
] satisfies ({ title: string; description: string; icon: SymbolViewProps["name"] } & (
  { href: "/textboox" | "/mistakes" } | { topic: keyof typeof studyTopics }
))[];
