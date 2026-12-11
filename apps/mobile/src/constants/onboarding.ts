import type { OnboardingProfile } from "../services/onboarding";

export const levels = ["beginner", "hangul", "exam"] as const;

export const onboardingCopy = {
  id: {
    intro: ["Mulai belajar bahasa Korea", "Siapkan diri untuk EPS-TOPIK, mulai dari kemampuanmu saat ini."],
    overview: ["Kenali Korea LMS", "Pelajari materi bertahap, tandai pelajaran yang selesai, lalu lanjutkan dari materi terakhir saat login."],
    language: ["Pilih bahasa", "Bahasa ini dipakai untuk panduan awal belajar."],
    name: ["Siapa namamu?", "Masukkan nama panggilan yang ingin kamu lihat di beranda."],
    namePlaceholder: "Nama panggilan",
    placement: ["Sudah sampai mana belajarmu?", "Pilih pernyataan yang paling menggambarkan kemampuanmu sekarang."],
    next: "Lanjut",
    back: "Kembali",
    finish: "Mulai belajar",
    saveError: "Pengaturan belum tersimpan. Coba lagi.",
    greeting: "Halo",
    recommendation: {
      beginner: ["Baru mulai", "Saya belum bisa membaca Hangul.", "Mulai dari mengenal huruf dan bunyi Hangul."],
      hangul: ["Sudah bisa membaca Hangul", "Saya bisa membaca Hangul, tetapi masih belajar kosakata dan kalimat dasar.", "Lanjutkan dengan kosakata dan kalimat dasar."],
      exam: ["Siap persiapan EPS-TOPIK", "Saya sudah memahami kalimat sederhana dan ingin fokus mempersiapkan ujian.", "Fokus pada materi membaca dan menyimak untuk EPS-TOPIK."],
    },
  },
  en: {
    intro: ["Start learning Korean", "Get ready for EPS-TOPIK from wherever you are today."],
    overview: ["Get to know Korea LMS", "Study one lesson at a time, mark it complete, and pick up where you left off when you sign in."],
    language: ["Choose a language", "This language is used for your getting-started guidance."],
    name: ["What's your name?", "Enter the name you'd like to see on your home screen."],
    namePlaceholder: "Preferred name",
    placement: ["How much Korean do you know?", "Choose the statement that best describes what you can do today."],
    next: "Continue",
    back: "Back",
    finish: "Start learning",
    saveError: "Your preferences couldn't be saved. Try again.",
    greeting: "Hello",
    recommendation: {
      beginner: ["Just starting", "I can't read Hangul yet.", "Start with Hangul letters and their sounds."],
      hangul: ["I can read Hangul", "I can read Hangul and am learning basic words and sentences.", "Continue with basic vocabulary and sentences."],
      exam: ["Ready for EPS-TOPIK prep", "I understand simple sentences and want to prepare for the exam.", "Focus on EPS-TOPIK reading and listening materials."],
    },
  },
} satisfies Record<OnboardingProfile["language"], Record<string, unknown>>;
