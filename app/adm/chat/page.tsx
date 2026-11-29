
"use client";

import { useRouter } from "next/navigation";

import ConversationList from "./components/ConversationList";
import ChatMessages from "./components/ChatMessage";
import ChatComposer from "./components/ChatComposer";

import { useAdminAuth } from "./hooks/useAdminAuth";
import { useAdminChat } from "./hooks/useAdminChat";

export default function ChatAdminPage() {
  const router = useRouter();

  const {
    authChecked,
    isAuthenticated,
    authenticatedFetch,
    handleLogout,
  } = useAdminAuth();

  const chat = useAdminChat({
    authChecked,
    isAuthenticated,
    authenticatedFetch,
  });

  async function logout() {
    await handleLogout();
    router.replace("/adm/login");
  }

  if (!authChecked || !isAuthenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black text-white">
        <p className="text-sm text-zinc-400">
          {!authChecked
            ? "Verificando sessão..."
            : "Redirecionando para o login..."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black p-3 text-white sm:p-6">
      <div className="mx-auto flex h-[calc(100vh-24px)] max-w-7xl overflow-hidden rounded-xl border border-white/10 bg-zinc-950 sm:h-[calc(100vh-48px)]">
        <ConversationList
          conversations={chat.conversations}
          selectedConversationId={chat.selectedConversation?._id ?? null}
          unreadCounts={chat.unreadCounts}
          conversationFilter={chat.conversationFilter}
          loading={chat.loadingConversations}
          onFilterChange={chat.setConversationFilter}
          onSelectConversation={(conversation) =>
            void chat.selectConversation(conversation)
          }
          onLogout={() => void logout()}
        />

        <section className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-4 border-b border-white/10 p-4 sm:p-5">
            <div className="min-w-0">
              <h2 className="truncate font-semibold">
                {chat.selectedConversation?.name ?? "Painel de atendimento"}
              </h2>

              <p className="text-sm text-zinc-400">
                {chat.selectedConversation
                  ? chat.selectedConversation.status === "open"
                    ? "Conversa aberta"
                    : "Conversa encerrada"
                  : "Selecione uma conversa para visualizar o histórico."}
              </p>
            </div>

            {chat.selectedConversation?.status === "open" && (
              <button
                type="button"
                onClick={() => void chat.closeConversation()}
                disabled={chat.closingConversation || chat.sending}
                className="shrink-0 rounded-lg border border-red-500/40 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 disabled:opacity-50 sm:px-4"
              >
                {chat.closingConversation ? "Encerrando..." : "Encerrar"}
              </button>
            )}
          </header>

          <ChatMessages
            messages={chat.messages}
            conversationId={chat.selectedConversation?._id ?? null}
            conversationName={chat.selectedConversation?.name ?? "Cliente"}
            loading={chat.loadingMessages}
          />

          {chat.error && (
            <p
              role="alert"
              className="border-t border-red-500/20 px-4 py-2 text-sm text-red-400"
            >
              {chat.error}
            </p>
          )}

          {chat.selectedConversation?.status === "closed" && (
            <div className="border-t border-white/10 bg-zinc-900/60 px-4 py-3 text-center">
              <p className="text-sm text-zinc-400">
                Esta conversa foi encerrada. O envio de mensagens está
                desabilitado.
              </p>
            </div>
          )}

          <ChatComposer
            message={chat.message}
            onMessageChange={chat.setMessage}
            onSend={() => void chat.sendMessage()}
            disabled={false}
            sending={chat.sending}
            closingConversation={chat.closingConversation}
            conversationSelected={Boolean(chat.selectedConversation)}
            conversationClosed={
              chat.selectedConversation?.status === "closed"
            }
          />
        </section>
      </div>
    </main>
  );
}
