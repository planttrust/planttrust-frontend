/** Copied from planttrust-backend contracts/m3-mcp-ai.md. Keep the two in sync. */

/** What the chat screen sends (POST /api/mcp-ai/chat). */
export interface ChatInput {
  message: string; // 1-1000 characters
  conversationId?: string; // leave out to start a new conversation
}

/** The assistant's tools (Sprint 2). `toolUsed` can also be a newer tool this list doesn't know yet. */
export type ToolName =
  'list_open_projects' | 'get_project' | 'get_escrow_status' | 'get_trust_index';

/** What the chat endpoint returns. */
export interface ChatReply {
  conversationId: string; // send it back to continue the same conversation
  reply: string;
  // The tool that answered, e.g. 'get_project'. null for the help reply and for
  // "Which project do you mean?".
  toolUsed: ToolName | (string & {}) | null;
  // The tool's structuredContent, e.g. { projects: [...] } or { project: {...} }; null without a tool.
  data: unknown;
}

export interface ModuleHealth {
  module: string;
  status: string;
}
