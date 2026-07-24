import { create } from 'zustand';
import { componentsApi, promptsApi, type SavedComponent, type User } from '../lib/api';

interface ChatMessage {
  role: 'user' | 'ai';
  message: string;
}

interface AppState {
  user: User | null;
  currentCode: string;
  promptHistory: string[];
  chatHistory: ChatMessage[];
  savedComponents: SavedComponent[];
  isGenerating: boolean;
  sessionId: string;

  setUser: (user: User | null) => void;
  setCode: (code: string) => void;
  setGenerating: (value: boolean) => void;
  addPrompt: (prompt: string) => void;
  setPromptHistory: (prompts: string[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  setChatHistory: (messages: ChatMessage[]) => void;
  clearChatHistory: () => void;
  saveComponent: (name: string, code: string, tags?: string[]) => Promise<void>;
  deleteComponent: (id: string) => Promise<void>;
  loadComponent: (component: SavedComponent) => void;
  fetchLibrary: () => Promise<void>;
  fetchPromptHistory: () => Promise<void>;
}

const generateSessionId = () =>
  `session_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

export const useStore = create<AppState>((set) => ({
  user: null,
  currentCode: '',
  promptHistory: [],
  chatHistory: [],
  savedComponents: [],
  isGenerating: false,
  sessionId: generateSessionId(),

  setUser: (user) => set({ user }),
  setCode: (code) => set({ currentCode: code }),
  setGenerating: (value) => set({ isGenerating: value }),

  addPrompt: (prompt) =>
    set((state) => ({
      promptHistory: [prompt, ...state.promptHistory.filter((p) => p !== prompt)].slice(0, 10),
    })),

  setPromptHistory: (prompts) => set({ promptHistory: prompts }),

  addChatMessage: (message) =>
    set((state) => ({ chatHistory: [...state.chatHistory, message] })),

  setChatHistory: (messages) => set({ chatHistory: messages }),

  clearChatHistory: () => set({ chatHistory: [], sessionId: generateSessionId() }),

  saveComponent: async (name, code, tags = []) => {
    const { data } = await componentsApi.save({ name, code, tags });
    set((state) => ({
      savedComponents: [data.component, ...state.savedComponents],
    }));
  },

  deleteComponent: async (id) => {
    await componentsApi.delete(id);
    set((state) => ({
      savedComponents: state.savedComponents.filter((c) => c.id !== id),
    }));
  },

  loadComponent: (component) => {
    set({
      currentCode: component.code,
      chatHistory: [],
      sessionId: generateSessionId(),
    });
  },

  fetchLibrary: async () => {
    const { data } = await componentsApi.list();
    set({ savedComponents: data.components });
  },

  fetchPromptHistory: async () => {
    const { data } = await promptsApi.list();
    set({ promptHistory: data.prompts });
  },
}));

export const DEFAULT_CODE = `export default function WelcomeCard() {
  return (
    <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-dashed border-gray-600 bg-gray-900/50 p-8">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-white">Welcome to ComponentCraft AI</h2>
        <p className="mt-2 text-gray-400">Describe a component above and click Generate</p>
      </div>
    </div>
  );
}`;
