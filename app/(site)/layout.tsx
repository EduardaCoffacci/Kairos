import type { ReactNode } from "react";
import { ChatProvider } from "./context/ChatContext";
import AtendenteWhatsApp from "@/app/(site)/chat-cliente/Chat";

interface SiteLayoutProps {
  children: ReactNode;
}

export default function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <ChatProvider>
      {children}
      <AtendenteWhatsApp />
    </ChatProvider>
  );
}
