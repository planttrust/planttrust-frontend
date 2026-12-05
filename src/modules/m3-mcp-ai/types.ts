/** Copied from planttrust-backend contracts/m3-mcp-ai.md. Keep the two in sync. */

/** What the chat screen sends (POST /api/mcp-ai/chat). */
export interface ChatInput {
  message: string; // 1-1000 characters
  conversationId?: string; // leave out to start a new conversation
}

/** What the chat endpoint returns. */
export interface ChatReply {
  conversationId: string; // send it back to continue the same conversation
  reply: string;
  toolUsed: string | null; // e.g. 'list_open_projects', null for the help reply
  data: unknown; // the tool's raw result, e.g. { projects: [...] }
}

export interface ModuleHealth {
  module: string;
  status: string;
}
