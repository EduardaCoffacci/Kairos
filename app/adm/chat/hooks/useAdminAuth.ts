
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

const SESSION_ERROR = "Sessão inválida ou expirada.";

export function useAdminAuth() {
  const router = useRouter();

  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const authenticatedFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers);

      if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers,
        credentials: "include",
      });

      if (response.status === 401) {
        setIsAuthenticated(false);
        throw new Error(SESSION_ERROR);
      }

      if (response.status === 403) {
        throw new Error("Você não tem permissão para realizar esta ação.");
      }

      return response;
    },
    [],
  );

  useEffect(() => {
    async function checkSession() {
      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error(SESSION_ERROR);
        }

        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
        router.replace("/adm/login");
      } finally {
        setAuthChecked(true);
      }
    }

    checkSession();
  }, [router]);

  const handleLogout = useCallback(async () => {
    try {
      await authenticatedFetch("/auth/logout", {
        method: "POST",
      });
    } catch {
      // Mesmo se a sessão expirou, o usuário será redirecionado.
    } finally {
      setIsAuthenticated(false);
      router.replace("/adm/login");
    }
  }, [authenticatedFetch, router]);

  return {
    authChecked,
    isAuthenticated,
    authenticatedFetch,
    handleLogout,
  };
}
