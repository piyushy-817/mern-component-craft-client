import axios from 'axios';

const DEFAULT_API_BASE =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5001'
    : window.location.origin;

const API_BASE = import.meta.env.VITE_API_URL || DEFAULT_API_BASE;

export const api = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export interface SavedComponent {
  id: string;
  name: string;
  code: string;
  tags: string[];
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'ai';
  message: string;
}

export const authApi = {
  signup: (email: string, password: string, firstName: string, lastName: string) =>
    api.post<{ user: User }>('/auth/signup', { email, password, firstName, lastName }),
  login: (email: string, password: string) =>
    api.post<{ user: User }>('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<{ user: User }>('/auth/me'),
};

export const componentsApi = {
  list: () => api.get<{ components: SavedComponent[] }>('/components'),
  save: (data: { name: string; code: string; tags?: string[] }) =>
    api.post<{ component: SavedComponent }>('/components', data),
  delete: (id: string) => api.delete(`/components/${id}`),
};

export const promptsApi = {
  list: () => api.get<{ prompts: string[] }>('/prompts'),
  add: (prompt: string) => api.post<{ prompts: string[] }>('/prompts', { prompt }),
};

export const generateApi = {
  getChatSession: (sessionId: string) =>
    api.get<{ messages: ChatMessage[] }>(`/generate/chat/${sessionId}`),
};

type StreamEvent =
  | { type: 'chunk'; content: string }
  | { type: 'done'; code: string }
  | { type: 'error'; error: string };

export async function streamGenerate(
  endpoint: string,
  body: Record<string, unknown>,
  onChunk: (chunk: string) => void
): Promise<string> {
  const response = await fetch(`${API_BASE}/api/generate${endpoint}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let buffer = '';
  let finalCode = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const event: StreamEvent = JSON.parse(line.slice(6));
          if (event.type === 'chunk') {
            onChunk(event.content);
          } else if (event.type === 'done') {
            finalCode = event.code;
          } else if (event.type === 'error') {
            throw new Error(event.error);
          }
        } catch (e) {
          if (e instanceof SyntaxError) continue;
          throw e;
        }
      }
    }
  }

  return finalCode;
}
