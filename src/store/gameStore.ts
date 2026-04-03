import { create } from 'zustand';

export type GameStatus = 'joining' | 'lobby' | 'playing' | 'feedback' | 'leaderboard' | 'finished';

interface Participant {
  id: string;
  username: string;
}

interface LeaderboardEntry {
  username: string;
  score: number;
}

interface Question {
  questionText: string;
  options: string[];
  questionIndex: number;
  totalQuestions: number;
  timer: number;
}

interface GameState {
  status: GameStatus;
  participants: Participant[];
  currentQuestion: Question | null;
  timer: number;
  selectedAnswer: number | null;
  lastAnswerResult: { isCorrect: boolean; correctAnswer: number; score: number } | null;
  leaderboard: LeaderboardEntry[];
  
  setStatus: (status: GameStatus) => void;
  setParticipants: (participants: Participant[]) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setTimer: (timer: number) => void;
  setSelectedAnswer: (answer: number | null) => void;
  setLastAnswerResult: (result: { isCorrect: boolean; correctAnswer: number; score: number } | null) => void;
  setLeaderboard: (leaderboard: LeaderboardEntry[]) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  status: 'joining',
  participants: [],
  currentQuestion: null,
  timer: 0,
  selectedAnswer: null,
  lastAnswerResult: null,
  leaderboard: [],

  setStatus: (status) => set({ status }),
  setParticipants: (participants) => set({ participants }),
  setCurrentQuestion: (question) => set({ currentQuestion: question }),
  setTimer: (timer) => set({ timer }),
  setSelectedAnswer: (answer) => set({ selectedAnswer: answer }),
  setLastAnswerResult: (result) => set({ lastAnswerResult: result }),
  setLeaderboard: (leaderboard) => set({ leaderboard }),
  resetGame: () => set({
    status: 'joining',
    participants: [],
    currentQuestion: null,
    timer: 0,
    selectedAnswer: null,
    lastAnswerResult: null,
    leaderboard: [],
  }),
}));
