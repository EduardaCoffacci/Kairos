import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Kairos | Administração",
    template: "%s | Kairos ADM",
  },
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return children;
}