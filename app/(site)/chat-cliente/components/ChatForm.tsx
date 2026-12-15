"use client";

import type { FormEvent } from "react";

interface ChatFormProps {
  message: string;
  sending: boolean;
  disabled: boolean;
  onMessageChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function ChatForm({
  message,
  sending,
  disabled,
  onMessageChange,
  onSubmit,
}: ChatFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex shrink-0 items-center gap-2 border-t border-gray-100 bg-white p-3"
    >
      <label htmlFor="chat-message" className="sr-only">
        Digite sua mensagem
      </label>

      <input
        id="chat-message"
        type="text"
        value={message}
        onChange={(event) => onMessageChange(event.target.value)}
        placeholder="Digite sua mensagem..."
        maxLength={2000}
        autoComplete="off"
        disabled={disabled || sending}
        className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus-visible:border-[var(--kairos-orange)] focus-visible:ring-2 focus-visible:ring-orange-100 disabled:cursor-not-allowed disabled:opacity-60"
      />

      <button
        type="submit"
        disabled={!message.trim() || disabled || sending}
        aria-label={sending ? "Enviando mensagem" : "Enviar mensagem"}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--kairos-orange)] text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kairos-orange)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {sending ? (
          <span className="text-xs" aria-hidden="true">
            ...
          </span>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-5 w-5"
          >
            <path d="m22 2-7 20-4-9-9-4Z" />
            <path d="M22 2 11 13" />
          </svg>
        )}
      </button>
    </form>
  );
}