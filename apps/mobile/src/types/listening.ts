export type ListeningQuestion = {
  id: string;
  prompt: string;
  audioUrl: string;
  durationSeconds?: number | null;
  options: string[];
  revision: number;
};

export type ListeningAnswer = {
  questionId: string;
  optionIndex: number;
  isCorrect: boolean;
  correctIndex: number;
  transcript: string | null;
  explanation: string;
};
