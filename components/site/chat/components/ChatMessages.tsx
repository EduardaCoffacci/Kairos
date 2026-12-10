
"use client";

import { useEffect, useRef } from "react";
import type { Message } from "../chat.types";

interface ChatMessagesProps {
  messages: Message[];
  visitorName: string;
  loading: boolean;
}

export default function ChatMessages({
  messages,
  visitorName,
  loading,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  return (
    <div
      role="log"
      aria-label="Histórico de mensagens do atendimento"
      aria-relevant="additions"
      className="flex flex-1 flex-col gap-4 overflow-y-auto bg-[#F5F6F8] p-4"
    >
      {/* Mensagem de boas-vindas */}
      <div className="flex justify-start">
        <div className="max-w-[90%] rounded-2xl rounded-tl-sm border border-gray-100 bg-white p-3.5 shadow-sm">
          <p className="mb-1 text-xs font-bold text-[var(--kairos-orange)]">
            Atendimento Kairos
          </p>

          <p className="text-sm leading-relaxed text-gray-700">
            Olá, {visitorName}! Seja bem-vindo(a) à Kairos Industrial!
          </p>

          <p className="mt-2 text-sm leading-relaxed text-gray-700">
            Como podemos ajudar você? Envie sua mensagem e nossa equipe poderá
            responder por aqui.
          </p>
        </div>
      </div>

      {/* Carregamento */}
      {loading && (
        <p className="text-center text-xs text-gray-500" role="status">
          Carregando mensagens...
        </p>
      )}

      {/* Histórico */}
      {messages.map((item) => {
        const isVisitor = item.sender === "visitor";

        return (
          <div
            key={item._id}
            className={`flex ${isVisitor ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm ${
                isVisitor
                  ? "rounded-tr-sm bg-[var(--kairos-orange)] text-white"
                  : "rounded-tl-sm border border-gray-100 bg-white text-gray-800"
              }`}
            >
              <p
                className={`mb-1 text-[11px] font-semibold ${
                  isVisitor
                    ? "text-white/85"
                    : "text-[var(--kairos-orange)]"
                }`}
              >
                {isVisitor ? "Você" : "Atendimento Kairos"}
              </p>

              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                {item.content}
              </p>

              <time
                dateTime={new Date(item.createdAt).toISOString()}
                className={`mt-2 block text-right text-[10px] ${
                  isVisitor ? "text-white/80" : "text-gray-500"
                }`}
              >
                {new Date(item.createdAt).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </div>
          </div>
        );
      })}

      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}
