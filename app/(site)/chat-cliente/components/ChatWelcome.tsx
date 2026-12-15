
"use client";

import type { FormEvent } from "react";

interface ChatWelcomeProps {
  visitorName: string;
  loading: boolean;
  starting: boolean;
  error: string;
  onNameChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function ChatWelcome({
  visitorName,
  loading,
  starting,
  error,
  onNameChange,
  onSubmit,
}: ChatWelcomeProps) {
  const disabled = loading || starting;
  const canSubmit = visitorName.trim().length >= 2;

  return (
    <form
      onSubmit={onSubmit}
      aria-labelledby="welcome-title"
      className="flex flex-1 flex-col justify-center gap-5 bg-gray-50 p-6"
    >
      <div className="text-center">
        <div
          aria-hidden="true"
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            aria-hidden="true"
            className="h-8 w-8 text-[var(--kairos-orange)]"
          >
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.9L3 21l1.9-5.5a8.4 8.4 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z" />
          </svg>
        </div>

        <h3
          id="welcome-title"
          className="text-xl font-bold text-gray-900"
        >
          Olá! Seja bem-vindo.
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Estamos prontos para ajudar você. Informe seu nome para iniciar o
          atendimento.
        </p>
      </div>

      <div>
        <label
          htmlFor="visitor-name"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Como podemos chamar você?
        </label>

        <input
          id="visitor-name"
          type="text"
          name="visitorName"
          value={visitorName}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Digite seu nome"
          minLength={2}
          maxLength={80}
          autoComplete="name"
          required
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "welcome-error" : undefined}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus-visible:border-[var(--kairos-orange)] focus-visible:ring-2 focus-visible:ring-orange-100 disabled:cursor-not-allowed disabled:bg-gray-100"
        />
      </div>

      {error && (
        <p
          id="welcome-error"
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-xs text-red-700"
        >
          {error}
        </p>
      )}

      {loading && (
        <p role="status" className="text-center text-xs text-gray-600">
          Verificando atendimento anterior...
        </p>
      )}

      <button
        type="submit"
        disabled={disabled || !canSubmit}
        className="flex w-full items-center justify-center rounded-xl bg-[var(--kairos-orange)] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kairos-orange)] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {starting ? "Iniciando atendimento..." : "Iniciar atendimento"}
      </button>

      <p className="text-center text-xs text-gray-500">
        Atendimento oficial • Kairos Industrial
      </p>
    </form>
  );
}
