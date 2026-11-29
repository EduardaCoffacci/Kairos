
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type {
  Conversation,
  ConversationFilter,
  Message,
  UnreadCount,
} from "../chat-admin.types";

import { REFRESH_INTERVAL } from "../chat-admin.constants";

const SESSION_ERROR = "Sessão inválida ou expirada.";

function isSessionError(error: unknown) {
  return error instanceof Error && error.message === SESSION_ERROR;
}

type Props = {
  authChecked: boolean;
  isAuthenticated: boolean;
  authenticatedFetch: (
    path: string,
    options?: RequestInit,
  ) => Promise<Response>;
};

export function useAdminChat({
  authChecked,
  isAuthenticated,
  authenticatedFetch,
}: Props) {
  // Estados
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] =
    useState<Conversation | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");

  const [conversationFilter, setConversationFilter] =
    useState<ConversationFilter>("all");

  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [closingConversation, setClosingConversation] = useState(false);
  const [error, setError] = useState("");

  // Referências
  const selectedConversationRef = useRef<Conversation | null>(null);
  const requestIdRef = useRef(0);

  // Mantém a conversa selecionada atualizada na referência.
  useEffect(() => {
    selectedConversationRef.current = selectedConversation;
  }, [selectedConversation]);

  // Limpa os dados do painel.
  const clearAdminData = useCallback(() => {
    requestIdRef.current += 1;
    selectedConversationRef.current = null;

    setConversations([]);
    setSelectedConversation(null);
    setMessages([]);
    setUnreadCounts({});
    setMessage("");
    setConversationFilter("all");
    setLoadingMessages(false);
    setSending(false);
    setClosingConversation(false);
  }, []);

  // Limpa os dados quando o administrador perde a autenticação.
  useEffect(() => {
    if (authChecked && !isAuthenticated) {
      clearAdminData();
      setLoadingConversations(false);
    }
  }, [authChecked, isAuthenticated, clearAdminData]);

  // Atualiza as mensagens não lidas.
  const refreshUnreadCounts = useCallback(async () => {
    try {
      const response = await authenticatedFetch("/chat/unread-counts");

      if (!response.ok) {
        throw new Error("Não foi possível consultar as mensagens não lidas.");
      }

      const data: UnreadCount[] = await response.json();

      const counts: Record<string, number> = {};

      for (const item of data) {
        if (item.count > 0) {
          counts[item.conversationId] = item.count;
        }
      }

      setUnreadCounts(counts);
    } catch (error) {
      if (!isSessionError(error)) {
        console.error("Erro ao atualizar contadores:", error);
      }
    }
  }, [authenticatedFetch]);

  // Atualiza a lista de conversas.
  const refreshConversations = useCallback(async () => {
    try {
      const response = await authenticatedFetch("/chat/conversations");

      if (!response.ok) {
        throw new Error("Não foi possível carregar as conversas.");
      }

      const data: Conversation[] = await response.json();

      data.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );

      setConversations(data);

      const selected = selectedConversationRef.current;

      if (selected) {
        const updated = data.find((item) => item._id === selected._id);

        if (updated) {
          selectedConversationRef.current = updated;
          setSelectedConversation(updated);
        } else {
          selectedConversationRef.current = null;
          setSelectedConversation(null);
          setMessages([]);
        }
      }

      setError("");
    } catch (error) {
      if (!isSessionError(error)) {
        console.error("Erro ao atualizar conversas:", error);

        if (error instanceof Error) {
          setError((current) => current || error.message);
        }
      }
    } finally {
      setLoadingConversations(false);
    }
  }, [authenticatedFetch]);

  // Atualiza as mensagens da conversa selecionada.
  const refreshSelectedMessages = useCallback(
    async (conversationId: string, requestId: number) => {
      const response = await authenticatedFetch(
        `/chat/admin/conversations/${conversationId}/messages`,
      );

      if (!response.ok) {
        throw new Error("Não foi possível carregar as mensagens.");
      }

      const data: Message[] = await response.json();

      if (
        requestId !== requestIdRef.current ||
        selectedConversationRef.current?._id !== conversationId
      ) {
        return;
      }

      setMessages((current) => {
        const byId = new Map<string, Message>();

        current.forEach((item) => {
          if (item.conversationId === conversationId) {
            byId.set(item._id, item);
          }
        });

        data.forEach((item) => byId.set(item._id, item));

        return [...byId.values()].sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );
      });
    },
    [authenticatedFetch],
  );

  // Atualiza os dados periodicamente.
  useEffect(() => {
    if (!authChecked || !isAuthenticated) return;

    void refreshConversations();
    void refreshUnreadCounts();

    const interval = window.setInterval(() => {
      void refreshConversations();
      void refreshUnreadCounts();

      const selected = selectedConversationRef.current;

      if (selected) {
        void refreshSelectedMessages(
          selected._id,
          requestIdRef.current,
        ).catch((error) => {
          if (!isSessionError(error)) {
            console.error("Erro ao atualizar mensagens:", error);
          }
        });
      }
    }, REFRESH_INTERVAL);

    return () => window.clearInterval(interval);
  }, [
    authChecked,
    isAuthenticated,
    refreshConversations,
    refreshUnreadCounts,
    refreshSelectedMessages,
  ]);

  // Seleciona uma conversa e registra a leitura.
  const selectConversation = useCallback(
    async (conversation: Conversation) => {
      const requestId = ++requestIdRef.current;

      selectedConversationRef.current = conversation;
      setSelectedConversation(conversation);
      setMessages([]);
      setMessage("");
      setLoadingMessages(true);
      setError("");

      try {
        await refreshSelectedMessages(conversation._id, requestId);

        const response = await authenticatedFetch(
          `/chat/conversations/${conversation._id}/read`,
          { method: "PATCH" },
        );

        if (!response.ok) {
          throw new Error("Não foi possível registrar a leitura.");
        }

        await refreshUnreadCounts();
      } catch (error) {
        if (requestId !== requestIdRef.current) return;

        if (!isSessionError(error)) {
          console.error("Erro ao abrir conversa:", error);

          if (error instanceof Error) {
            setError(error.message);
          }
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setLoadingMessages(false);
        }
      }
    },
    [authenticatedFetch, refreshSelectedMessages, refreshUnreadCounts],
  );

  // Envia uma mensagem.
  const sendMessage = useCallback(async () => {
    const content = message.trim();
    const conversation = selectedConversation;

    if (
      !content ||
      !conversation ||
      conversation.status !== "open" ||
      sending ||
      closingConversation
    ) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await authenticatedFetch("/chat/admin/messages", {
        method: "POST",
        body: JSON.stringify({
          conversationId: conversation._id,
          content,
        }),
      });

      if (!response.ok) {
        throw new Error("Não foi possível enviar a mensagem.");
      }

      setMessage("");

      await refreshSelectedMessages(
        conversation._id,
        requestIdRef.current,
      );

      await refreshConversations();
    } catch (error) {
      if (!isSessionError(error)) {
        console.error("Erro ao enviar mensagem:", error);

        if (error instanceof Error) {
          setError(error.message);
        }
      }
    } finally {
      setSending(false);
    }
  }, [
    message,
    selectedConversation,
    sending,
    closingConversation,
    authenticatedFetch,
    refreshSelectedMessages,
    refreshConversations,
  ]);

  // Encerra uma conversa.
  const closeConversation = useCallback(async () => {
    const conversation = selectedConversation;

    if (
      !conversation ||
      conversation.status !== "open" ||
      closingConversation ||
      sending
    ) {
      return;
    }

    if (!window.confirm("Tem certeza de que deseja encerrar esta conversa?")) {
      return;
    }

    setClosingConversation(true);
    setError("");

    try {
      const response = await authenticatedFetch(
        `/chat/conversations/${conversation._id}/close`,
        { method: "PATCH" },
      );

      if (!response.ok) {
        throw new Error("Não foi possível encerrar a conversa.");
      }

      await refreshConversations();
      setMessage("");
    } catch (error) {
      if (!isSessionError(error)) {
        console.error("Erro ao encerrar conversa:", error);

        if (error instanceof Error) {
          setError(error.message);
        }
      }
    } finally {
      setClosingConversation(false);
    }
  }, [
    selectedConversation,
    closingConversation,
    sending,
    authenticatedFetch,
    refreshConversations,
  ]);

  return {
    conversations,
    selectedConversation,
    messages,
    unreadCounts,
    message,
    setMessage,
    conversationFilter,
    setConversationFilter,
    loadingConversations,
    loadingMessages,
    sending,
    closingConversation,
    error,
    setError,
    clearAdminData,
    refreshUnreadCounts,
    refreshConversations,
    refreshSelectedMessages,
    selectConversation,
    sendMessage,
    closeConversation,
  };
}
