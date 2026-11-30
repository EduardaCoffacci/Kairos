"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import LoginForm, {
  type LoginFormData,
} from "@/components/adm/login/LoginForm";

import LoginLoading from "@/components/adm/login/LoginLoading";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3001" : "");

export default function AdminLoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          credentials: "include",
          signal: controller.signal,
        });

        if (response.ok) {
          router.replace("/adm/chat");
        }
      } catch {
      } finally {
        if (!controller.signal.aborted) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => controller.abort();
  }, [router]);

  async function handleLogin(data: LoginFormData) {
    setError("");
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        setError("Usuário ou senha inválidos.");
        return;
      }

      router.replace("/adm/chat");
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setLoginLoading(false);
    }
  }

  if (checkingSession) {
    return <LoginLoading />;
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08090b] px-4 py-12 text-white sm:px-6">
      {/* Background */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#e04f11]/10 blur-[140px]" />

      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#e04f11]/10 blur-[140px]" />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#08090b_80%)]" />

      <section className="relative w-full max-w-[420px]">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111214] shadow-[0_20px_80px_rgba(0,0,0,0.5)]">
          <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#e04f11] to-transparent" />

          <div className="p-7 sm:p-9">
            <header className="mb-8">
              <div className="mb-7 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e04f11]">
                  <span className="text-2xl font-black text-white">K</span>
                </div>

                <div>
                  <p className="text-lg font-bold tracking-wide">KAIROS</p>
                  <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500">
                    Industrial
                  </p>
                </div>
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Atendimento
              </h1>

              <p className="mt-2 text-sm leading-6 text-zinc-400">
                Acesse sua conta para gerenciar o atendimento da Kairós.
              </p>
            </header>

            <LoginForm
              loginLoading={loginLoading}
              error={error}
              onSubmit={handleLogin}
            />
          </div>
        </div>

        <footer className="mt-6 text-center">
          <p className="text-xs text-zinc-500">Kairós Industrial</p>

          <p className="mt-1 text-[10px] text-zinc-700">
            © {new Date().getFullYear()} Todos os direitos reservados.
          </p>
        </footer>
      </section>
    </main>
  );
}
