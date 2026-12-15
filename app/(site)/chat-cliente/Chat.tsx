"use client";

import { useChat } from "@/app/(site)/context/ChatContext";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  createChatConversation,
  fetchVisitorConversation,
  fetchConversationMessages,
} from "./chat.api";

import { createChatSocket } from "./chat.socket";
import { CHAT_CONFIG } from "./chat.constants";
import { getConversationId } from "./chat.utils";

import type { FormEvent } from "react";
import type { Socket } from "socket.io-client";

import type {
  Conversation,
  Message,
  SocketResponse,
  ConversationClosedPayload,
} from "./chat.types";

import ChatHeader from "./components/ChatHeader";
import ChatWelcome from "./components/ChatWelcome";
import ChatMessages from "./components/ChatMessages";
import ChatForm from "./components/ChatForm";
import ChatFloatingButton from "./components/ChatFloatingButton";

export default function AtendenteWhatsApp() {
  const { isChatOpen, setIsChatOpen } = useChat();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [visitorName, setVisitorName] = useState("");

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [startingNewConversation, setStartingNewConversation] = useState(false);
  const [socketReady, setSocketReady] = useState(false);

  const [error, setError] = useState("");
  const [closedNotice, setClosedNotice] = useState("");

  const socketRef = useRef<Socket | null>(null);

  // Evita mensagens duplicadas.

  const addMessage = useCallback((incoming: Message) => {
    setMessages((current) =>
      current.some((item) => item._id === incoming._id)
        ? current
        : [...current, incoming],
    );
  }, []);

  // Recupera uma conversa existente, se houver.

  useEffect(() => {
    let cancelled = false;

    async function initializeChat() {
      setLoading(true);
      setError("");
      setClosedNotice("");

      try {
        const visitorId =
          localStorage.getItem(CHAT_CONFIG.visitorStorageKey) ||
          `visitante-${crypto.randomUUID()}`;

        localStorage.setItem(CHAT_CONFIG.visitorStorageKey, visitorId);

        const conversationId = localStorage.getItem(
          CHAT_CONFIG.conversationStorageKey,
        );

        const visitorToken = localStorage.getItem(
          CHAT_CONFIG.visitorTokenStorageKey,
        );

        if (!conversationId || !visitorToken) {
          localStorage.removeItem(CHAT_CONFIG.conversationStorageKey);
          localStorage.removeItem(CHAT_CONFIG.visitorTokenStorageKey);

          setConversation(null);
          setMessages([]);
          return;
        }

        const saved = await fetchVisitorConversation(
          conversationId,
          visitorToken,
        );

        if (cancelled) return;

        const isValid =
          saved._id === conversationId &&
          saved.visitorId === visitorId &&
          saved.status === "open";

        if (!isValid) {
          localStorage.removeItem(CHAT_CONFIG.conversationStorageKey);
          localStorage.removeItem(CHAT_CONFIG.visitorTokenStorageKey);

          setConversation(null);
          setMessages([]);
          return;
        }

        setConversation(saved);

        const history = await fetchConversationMessages(
          saved._id,
          visitorToken,
        );

        if (!cancelled) {
          setMessages(history);
        }
      } catch (err) {
        console.error("Erro ao iniciar chat:", err);

        if (!cancelled) {
          setError(
            "Não foi possível conectar ao atendimento. Tente novamente.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initializeChat();

    return () => {
      cancelled = true;
    };
  }, []);

  // Cria uma conversa depois que o visitante informa o nome.
  async function startConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = visitorName.trim();

    if (name.length < 2) {
      setError("Informe seu nome com pelo menos 2 caracteres.");
      return;
    }

    if (startingNewConversation) return;

    setStartingNewConversation(true);
    setError("");

    try {
      let visitorId = localStorage.getItem(CHAT_CONFIG.visitorStorageKey);

      if (!visitorId) {
        visitorId = `visitante-${crypto.randomUUID()}`;

        localStorage.setItem(CHAT_CONFIG.visitorStorageKey, visitorId);
      }

      const result = await createChatConversation({
        name,
        visitorId,
      });

      if (!result.conversation?._id || !result.visitorToken) {
        throw new Error("A API não retornou a conversa e o token esperados.");
      }

      localStorage.setItem(
        CHAT_CONFIG.conversationStorageKey,
        result.conversation._id,
      );

      localStorage.setItem(
        CHAT_CONFIG.visitorTokenStorageKey,
        result.visitorToken,
      );

      setMessages([]);
      setMessage("");
      setClosedNotice("");
      setSocketReady(false);
      setConversation(result.conversation);
    } catch (err) {
      console.error("Erro ao iniciar atendimento:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível iniciar o atendimento. Tente novamente.",
      );
    } finally {
      setStartingNewConversation(false);
    }
  }

  // Solicita o nome novamente antes de criar outra conversa.
  function startNewConversation() {
    if (startingNewConversation) return;

    localStorage.removeItem(CHAT_CONFIG.conversationStorageKey);
    localStorage.removeItem(CHAT_CONFIG.visitorTokenStorageKey);

    setConversation(null);
    setMessages([]);
    setMessage("");
    setVisitorName("");
    setClosedNotice("");
    setError("");
    setSocketReady(false);
    setSending(false);
  }

  // Conecta o visitante à sala autenticada do Socket.IO.
  useEffect(() => {
    if (!conversation || conversation.status !== "open") {
      return;
    }

    const conversationId = conversation._id;

    const visitorToken = localStorage.getItem(
      CHAT_CONFIG.visitorTokenStorageKey,
    );

    if (!visitorToken) {
      socketRef.current = null;

      queueMicrotask(() => {
        setError("Autorização não encontrada. Recarregue o atendimento.");
      });

      return;
    }

    const socket = createChatSocket();

    socketRef.current = socket;

    function joinRoom() {
      socket.emit(
        "joinConversation",
        {
          conversationId,
          visitorToken,
        },
        (response: SocketResponse) => {
          if (socketRef.current !== socket) return;

          if (response?.success) {
            setSocketReady(true);
            setError("");
          } else {
            setSocketReady(false);

            setError(
              typeof response?.message === "string"
                ? response.message
                : "Não foi possível entrar na conversa.",
            );
          }
        },
      );
    }

    function handleNewMessage(incoming: Message) {
      if (getConversationId(incoming) !== conversationId) {
        return;
      }

      addMessage(incoming);
    }

    function handleConversationClosed(payload: ConversationClosedPayload) {
      if (payload?.conversationId !== conversationId) {
        return;
      }

      setConversation((current) => {
        if (!current || current._id !== conversationId) {
          return current;
        }

        return {
          ...current,
          status: "closed",
        };
      });

      setClosedNotice(
        payload.message || "Este atendimento foi encerrado pela equipe.",
      );

      setError("");
      setSocketReady(false);
      setMessage("");
      setSending(false);
    }

    function handleConnectError(err: Error) {
      console.error("Socket.IO — mensagem:", err.message);
      console.error("Socket.IO — erro completo:", err);

      setSocketReady(false);
      setError("Conexão em tempo real indisponível.");
    }

    socket.on("connect", joinRoom);
    socket.on("newMessage", handleNewMessage);
    socket.on("conversationClosed", handleConversationClosed);
    socket.on("connect_error", handleConnectError);

    if (socket.connected) {
      joinRoom();
    }

    return () => {
      socket.off("connect", joinRoom);
      socket.off("newMessage", handleNewMessage);
      socket.off("conversationClosed", handleConversationClosed);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [conversation, addMessage]);

  // Atualiza o estado quando a conversa não está mais disponível.
  function handleClosedConversation(conversationId: string) {
    setConversation((current) => {
      if (!current || current._id !== conversationId) {
        return current;
      }

      return {
        ...current,
        status: "closed",
      };
    });

    setClosedNotice(
      "Este atendimento não está mais disponível. Inicie um novo atendimento para continuar.",
    );

    setError("");
    setSocketReady(false);
    setMessage("");
  }

  // Verifica se o backend retornou um erro de conversa encerrada.
  function isConversationUnavailable(message: string) {
    const unavailableMessages = [
      "Conversa encerrada ou autorização inválida.",
      "Token inválido ou conversa fechada.",
      "Este atendimento foi encerrado pela equipe.",
    ];

    return unavailableMessages.includes(message);
  }

  // Define a mensagem de erro que será exibida ao visitante.
  function getSendErrorMessage(err: Error | null, responseMessage: string) {
    if (err) {
      return "Não foi possível enviar a mensagem. Verifique sua conexão e tente novamente.";
    }

    return (
      responseMessage || "Não foi possível enviar a mensagem. Tente novamente."
    );
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = message.trim();
    const currentConversation = conversation;
    const socket = socketRef.current;

    if (!content || !currentConversation || sending) return;

    if (currentConversation.status !== "open") {
      handleClosedConversation(currentConversation._id);
      return;
    }

    if (!socket?.connected || !socketReady) {
      setError("Conectando ao atendimento. Tente novamente em instantes.");
      return;
    }

    setSending(true);
    setError("");

    socket.timeout(10000).emit(
      "sendMessage",
      {
        conversationId: currentConversation._id,
        content,
      },
      (err: Error | null, response: SocketResponse) => {
        setSending(false);

        if (err || !response?.success) {
          const responseMessage =
            typeof response?.message === "string" ? response.message : "";

          if (isConversationUnavailable(responseMessage)) {
            handleClosedConversation(currentConversation._id);
            return;
          }

          setError(getSendErrorMessage(err, responseMessage));
          return;
        }

        setMessage("");

        if (
          response.message &&
          typeof response.message === "object" &&
          "_id" in response.message
        ) {
          addMessage(response.message as Message);
        }
      },
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 font-sans sm:bottom-6 sm:right-6">
      {isChatOpen && (
        <div
          id="chat-window"
          role="dialog"
          aria-modal="false"
          aria-labelledby="chat-title"
          className="absolute bottom-[82px] right-0 flex h-[min(620px,calc(100dvh-120px))] w-[370px] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:w-[390px]"
        >
          <ChatHeader
            status={conversation?.status ?? null}
            socketReady={socketReady}
            loading={loading}
            onClose={() => setIsChatOpen(false)}
          />

          {!conversation ? (
            <ChatWelcome
              visitorName={visitorName}
              loading={loading}
              starting={startingNewConversation}
              error={error}
              onNameChange={setVisitorName}
              onSubmit={startConversation}
            />
          ) : (
            <>
              <ChatMessages
                messages={messages}
                visitorName={conversation.name}
                loading={loading}
              />

              {conversation.status === "closed" && (
                <div className="shrink-0 border-t border-gray-100 bg-white p-4">
                  <div className="rounded-xl bg-gray-50 p-4 text-center">
                    <div
                      aria-hidden="true"
                      className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-6 w-6 text-green-600"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    </div>

                    <h3 className="font-bold text-gray-900">
                      Atendimento finalizado
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-gray-500">
                      {closedNotice ||
                        "Nossa equipe encerrou este atendimento. Agradecemos pelo contato!"}
                    </p>

                    <button
                      type="button"
                      onClick={startNewConversation}
                      disabled={startingNewConversation || loading}
                      className="mt-4 w-full rounded-xl bg-[var(--kairos-orange)] px-4 py-3 text-sm font-bold text-white transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--kairos-orange)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Iniciar novo atendimento
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="shrink-0 border-t border-red-100 bg-red-50 px-4 py-2 text-xs text-red-600"
                >
                  {error}
                </p>
              )}

              {conversation.status === "open" && (
                <ChatForm
                  message={message}
                  sending={sending}
                  disabled={loading || !socketReady}
                  onMessageChange={setMessage}
                  onSubmit={sendMessage}
                />
              )}
            </>
          )}

          <div className="shrink-0 border-t border-gray-100 bg-white px-3 py-2 text-center">
            <p className="text-[10px] tracking-wide text-gray-400">
              Atendimento • Kairos Industrial
            </p>
          </div>
        </div>
      )}

      <ChatFloatingButton
        isOpen={isChatOpen}
        onClick={() => setIsChatOpen(!isChatOpen)}
      />
    </div>
  );
}
