'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ApiError } from '@/shared/api/client';
import { useAuth } from '@/shared/auth/AuthProvider';
import { Button, buttonClasses } from '@/shared/ui/Button';
import { sendChatMessage } from '../api';

// Design: the PlantTrust UI prototype, Workspace › Assistant (#assistant).
// Sprint 1 shows only what the backend answers today: which projects are open. The project
// context picker, "Project at a glance", "Check an offer" and the project questions are added
// in the sprints that build them (see contracts/m3-mcp-ai.md).

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
}

/** Line icons from the prototype (24×24, drawn with a stroke). */
const ICONS = {
  sparkle: 'm12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  wallet: 'M20 8H4V5l13-2v5M4 8v12h16V8M16 12h5v5h-5z',
};

function Icon({ path, className = 'size-5' }: { path: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path d={path} />
    </svg>
  );
}

/** Questions the Sprint 1 assistant can answer (both use the list_open_projects tool). */
const SUGGESTIONS = [
  { text: 'Which projects are open?', icon: ICONS.grid },
  { text: 'What can I invest in?', icon: ICONS.wallet },
];

const MAX_LENGTH = 1000;

interface ChatError {
  message: string;
  needsLogin: boolean;
}

/** The backend no longer has this conversation (or it belongs to someone else). */
function isLostConversation(err: unknown) {
  return err instanceof ApiError && err.status === 404;
}

function toChatError(err: unknown): ChatError {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      return { message: 'Please log in to use the assistant.', needsLogin: true };
    }
    if (isLostConversation(err)) {
      return {
        message:
          'This conversation could not be found. Send your question again to start a new one.',
        needsLogin: false,
      };
    }
    // Server down (0) or a server error (5xx): the raw message ("Request failed (500)") means
    // nothing to a user.
    if (err.status === 0 || err.status >= 500) {
      return {
        message: 'The assistant is not available right now. Please try again in a moment.',
        needsLogin: false,
      };
    }
    return { message: err.message, needsLogin: false };
  }
  return { message: 'Something went wrong. Please try again.', needsLogin: false };
}

/** Shows the reply text: lines starting with "- " become a list, the line before them a heading. */
function ReplyText({ text }: { text: string }) {
  const lines = text.split('\n').filter((line) => line.trim() !== '');
  const bullets = lines.filter((line) => line.startsWith('- ')).map((line) => line.slice(2));
  const others = lines.filter((line) => !line.startsWith('- '));

  if (bullets.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        {others.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
    );
  }

  const [heading, ...rest] = others;
  return (
    <div className="flex flex-col gap-3">
      {heading && <h2 className="text-heading">{heading}</h2>}
      <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-brand">
        {bullets.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
      {rest.map((line, i) => (
        <p key={i} className="text-muted">
          {line}
        </p>
      ))}
    </div>
  );
}

/** Eyebrow, title and subtitle at the top of the page. */
function PageHeading() {
  return (
    <div className="flex flex-col gap-1">
      <p className="flex items-center gap-2 text-caption font-bold tracking-[1px] text-brand uppercase">
        <span aria-hidden="true" className="size-1.5 bg-brand" />
        Investor assistant
      </p>
      <h1 className="text-title">A clearer view of your projects</h1>
      <p className="text-muted">Ask which land projects are open for investment.</p>
    </div>
  );
}

export function AssistantHome() {
  const { status } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const nextId = useRef(1);
  // Blocks a second question before React has re-rendered (e.g. a fast double-click).
  const busy = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Keep the newest message in view, inside the chat card (the page itself doesn't jump).
  useEffect(() => {
    const box = scrollRef.current;
    box?.scrollTo?.({ top: box.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy.current) return;
    busy.current = true;

    setError(null);
    setSending(true);
    setInput('');
    setMessages((m) => [...m, { id: nextId.current++, role: 'user', text }]);

    try {
      const res = await sendChatMessage(
        conversationId ? { message: text, conversationId } : { message: text },
      );
      setConversationId(res.conversationId);
      setMessages((m) => [...m, { id: nextId.current++, role: 'assistant', text: res.reply }]);
    } catch (err) {
      // Take the question back out of the chat and into the box, so it can be sent again.
      setMessages((m) => m.slice(0, -1));
      setInput(text);
      setError(toChatError(err));
      // Without this, every retry would ask for the same missing conversation again.
      if (isLostConversation(err)) setConversationId(undefined);
    } finally {
      busy.current = false;
      setSending(false);
      inputRef.current?.focus();
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void ask(input);
  }

  // Enter sends; Shift + Enter adds a new line (as in the prototype).
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void ask(input);
    }
  }

  function newConversation() {
    setMessages([]);
    setConversationId(undefined);
    setInput('');
    setError(null);
    inputRef.current?.focus();
  }

  const started = messages.length > 0 || sending;
  // The backend's /chat needs a login (contracts/m3-mcp-ai.md).
  const signedOut = status === 'signed-out';

  // While the login check runs, or when logged out, show only the heading and a short card,
  // so the chat never flashes up and then disappears.
  if ((status === 'loading' || signedOut) && !started) {
    return (
      <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-5 py-10 md:px-12">
        <PageHeading />
        {status === 'loading' ? (
          <p role="status" className="text-muted">
            Loading the assistant…
          </p>
        ) : (
          <section className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <h2 className="text-heading">Log in to use the assistant</h2>
            <p className="text-muted">Your conversations are saved to your account.</p>
            <Link href="/login" className={buttonClasses('primary')}>
              Log in
            </Link>
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-5 py-10 md:px-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageHeading />
        <Button
          variant="secondary"
          onClick={newConversation}
          disabled={!started || sending}
          className="shrink-0"
        >
          New conversation
        </Button>
      </header>

      <section
        aria-label="Assistant chat"
        className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
      >
        <div ref={scrollRef} className="max-h-[60vh] min-h-80 overflow-y-auto p-6 sm:p-8">
          {!started ? (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <span className="mb-2 flex size-12 items-center justify-center rounded-control bg-tint text-brand">
                <Icon path={ICONS.sparkle} />
              </span>
              <h2 className="text-heading">What would you like to understand?</h2>
              <p className="text-muted">Start with a question about the open projects.</p>
              <div className="mt-4 grid w-full gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <Button key={s.text} variant="secondary" onClick={() => void ask(s.text)}>
                    <Icon path={s.icon} className="size-5 text-brand" />
                    {s.text}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div
              role="log"
              aria-live="polite"
              aria-label="Conversation"
              className="flex flex-col gap-6"
            >
              {messages.map((m) =>
                m.role === 'user' ? (
                  <div key={m.id} className="flex flex-col gap-1 rounded-control bg-tint px-5 py-4">
                    <span className="text-caption font-bold text-brand">You</span>
                    <p className="whitespace-pre-wrap text-muted">{m.text}</p>
                  </div>
                ) : (
                  <div key={m.id} className="flex flex-col gap-2 px-1">
                    <span className="text-caption font-bold text-muted">PlantTrust assistant</span>
                    <ReplyText text={m.text} />
                  </div>
                ),
              )}
              {sending && (
                <p role="status" className="px-1 text-muted">
                  The assistant is thinking…
                </p>
              )}
            </div>
          )}
        </div>

        {started && !sending && (
          <div className="flex flex-wrap gap-2 border-t border-border px-6 py-4 sm:px-8">
            {SUGGESTIONS.map((s) => (
              <Button key={s.text} variant="secondary" onClick={() => void ask(s.text)}>
                {s.text}
              </Button>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-border p-4 sm:p-6">
          {error && (
            <p role="alert" className="text-label text-red-700">
              {error.message}{' '}
              {error.needsLogin && (
                <Link href="/login" className="text-brand underline">
                  Log in
                </Link>
              )}
            </p>
          )}
          <form onSubmit={onSubmit} className="flex items-end gap-3">
            <label htmlFor="assistant-question" className="sr-only">
              Your question
            </label>
            <textarea
              id="assistant-question"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              maxLength={MAX_LENGTH}
              rows={2}
              placeholder="Ask about open projects…"
              aria-describedby="assistant-hint"
              className="min-h-12 min-w-0 flex-1 resize-y rounded-control border border-border bg-surface px-4 py-3 text-control text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            />
            <Button type="submit" disabled={sending || input.trim() === ''}>
              {sending ? 'Sending…' : 'Send'}
            </Button>
          </form>
          <p id="assistant-hint" className="text-caption text-muted">
            Answers use PlantTrust project data. Not financial advice. · Enter to send, Shift +
            Enter for a new line
          </p>
        </div>
      </section>
    </main>
  );
}
