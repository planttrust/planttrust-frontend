import type { ChatReply } from './types';

/** Used when NEXT_PUBLIC_USE_MOCKS=true or the /chat route doesn't exist on the backend. */
export const mockChatReply: ChatReply = {
  conversationId: 'mock-conversation',
  reply:
    '2 projects are open for investment:\n' +
    '- Pedro hill-country tea replanting (Pedro, Nuwara Eliya): goal LKR 12,000,000, raised LKR 0\n' +
    '- Galle cinnamon estate (Galle): goal LKR 3,000,000, raised LKR 250,000\n\n' +
    '(Sample answer: the assistant is not connected.)',
  toolUsed: 'list_open_projects',
  data: null,
};
