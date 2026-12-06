import { apiRequest } from '@/shared/api/client';
import { mockChatReply } from './mocks';
import type { ChatReply, ChatRequest, ModuleHealth } from './types';

const BASE = '/api/mcp-ai';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/** Asks the assistant a question. Pass the conversationId from the previous reply to continue. */
export async function sendChatMessage(message: string, conversationId?: string) {
  // /chat exists on the backend, so mocks are used only when NEXT_PUBLIC_USE_MOCKS=true.
  // (withMockFallback() is not used: it would also turn the backend's real 404 for an unknown
  // conversation into a fake answer.)
  if (process.env.NEXT_PUBLIC_USE_MOCKS === 'true') return mockChatReply;
  const body: ChatRequest = conversationId ? { message, conversationId } : { message };
  return apiRequest<ChatReply>(`${BASE}/chat`, { method: 'POST', body });
}
