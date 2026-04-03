import { create } from 'zustand';

interface UserState {
  username: string;
  roomCode: string;
  isJoined: boolean;
  setUser: (username: string, roomCode: string) => void;
  setJoined: (isJoined: boolean) => void;
  reset: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  username: '',
  roomCode: '',
  isJoined: false,
  setUser: (username, roomCode) => set({ username, roomCode }),
  setJoined: (isJoined) => set({ isJoined }),
  reset: () => set({ username: '', roomCode: '', isJoined: false }),
}));
