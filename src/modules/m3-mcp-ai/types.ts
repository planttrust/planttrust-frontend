/** Copied from planttrust-backend contracts/m3-mcp-ai.md. Keep the two in sync. */
export type RiskLevel = 'low' | 'medium' | 'high';

export interface RiskCheckResult {
  projectId: string;
  level: RiskLevel;
  reasons: string[];
}

/** POST /api/mcp-ai/chat request body. */
export interface ChatRequest {
  /** 1–1000 characters. */
  message: string;
  /** From an earlier reply; leave out to start a new conversation. */
  conversationId?: string;
}

/** One open project, as list_open_projects returns it (M2's Listing; only the fields shown here). */
export interface OpenProject {
  projectId: string;
  title: string;
  location: string;
  fundingGoal: number;
  fundedAmount: number;
}

/** POST /api/mcp-ai/chat response. */
export interface ChatReply {
  conversationId: string;
  /** The assistant's answer, plain text (may contain line breaks). */
  reply: string;
  /** Which MCP tool answered, e.g. "list_open_projects", or null if no tool was used. */
  toolUsed: string | null;
  /** The tool's structured data, e.g. { projects } for list_open_projects, or null. */
  data: { projects?: OpenProject[] } | null;
}

export interface ModuleHealth {
  module: string;
  status: string;
}
