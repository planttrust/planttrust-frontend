import { apiRequest } from '@/shared/api/client';
import type { ChatInput, ChatReply, ModuleHealth } from './types';

const BASE = '/api/mcp-ai';

export function getHealth() {
  return apiRequest<ModuleHealth>(`${BASE}/health`);
}

/**
 * Sends a chat message (needs a login). Leave out conversationId to start a new conversation;
 * send back the conversationId from the reply to continue it.
 */
export function sendChatMessage(input: ChatInput) {
  return apiRequest<ChatReply>(`${BASE}/chat`, { method: 'POST', body: input });
}
