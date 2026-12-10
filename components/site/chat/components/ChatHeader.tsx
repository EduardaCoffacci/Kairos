
"use client";

import Image from "next/image";

interface ChatHeaderProps {
  status: "open" | "closed" | null;
  socketReady: boolean;
  loading: boolean;
  onClose: () => void;
}

export default function ChatHeader({
  status,
  socketReady,
  loading,
  onClose,
}: ChatHeaderProps) {
  const connectionStatus = loading
    ? "Preparando atendimento..."
    : status === "closed"
      ? "Atendimento encerrado"
      : socketReady
        ? "Online • Atendimento conectado"
        : status === "open"
          ? "Conectando..."
          : "Atendimento ao cliente";

  const indicatorColor =
    status === "closed"
      ? "bg-red-300"
      : socketReady
        ? "bg-green-300"
        : "bg-yellow-300";

  return (
    <header className="flex shrink-0 items-center gap-3 bg-[var(--kairos-orange)] px-5 py-4 text-white">
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-white/80">
        <Image
          src="/atendente.jpg"
          alt=""
          fill
          sizes="48px"
          className="object-cover"
        />
      </div>

      <div className="min-w-0 flex-1">
        <h2
          id="chat-title"
          className="text-sm font-bold tracking-wide"
        >
          Kairos Industrial
        </h2>

        <div className="mt-1 flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${indicatorColor}`}
          />

          <span
            role="status"
            aria-live="polite"
            className="text-xs text-white/90"
          >
            {connectionStatus}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar atendimento"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <span aria-hidden="true">×</span>
      </button>
    </header>
  );
}
