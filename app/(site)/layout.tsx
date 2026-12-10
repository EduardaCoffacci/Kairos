import type { ReactNode } from "react";
import { ChatProvider } from "./context/ChatContext";
import AtendenteWhatsApp from "@/components/site/chat/Chat";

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
