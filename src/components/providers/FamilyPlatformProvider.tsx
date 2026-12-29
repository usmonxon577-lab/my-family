"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { ChristmasMusicPlayer } from "@/components/christmas/ChristmasMusicPlayer";
import { getMessages, type AppMessages } from "@/i18n/messages";
import type {
  FamilyMemberPublic,
  Locale,
  SafeSessionSnapshot,
} from "@/types/family";

interface ToastState {
  message: string;
  tone: "success" | "error";
}

interface FamilyPlatformContextValue {
  snapshot: SafeSessionSnapshot;
  locale: Locale;
  messages: AppMessages;
  effectsEnabled: boolean;
  currentUser: FamilyMemberPublic | null;
  isSyncing: boolean;
  setLocale: (locale: Locale) => Promise<void>;
  toggleEffects: () => Promise<void>;
  applySnapshot: (next: SafeSessionSnapshot) => void;
  mutateEndpoint: <T = Record<string, unknown>>(
    url: string,
    payload: Record<string, unknown>,
    successMessage?: string,
    method?: "POST" | "DELETE"
  ) => Promise<{ ok: boolean; data?: T; error?: string }>;
  notify: (message: string, tone?: "success" | "error") => void;
}

const FamilyPlatformContext =
  createContext<FamilyPlatformContextValue | null>(null);

interface FamilyPlatformProviderProps {
  initialSnapshot: SafeSessionSnapshot;
  initialLocale: Locale;
  initialEffectsEnabled: boolean;
  children: ReactNode;
}

export function FamilyPlatformProvider({
  initialSnapshot,
  initialLocale,
  initialEffectsEnabled,
  children,
}: FamilyPlatformProviderProps) {
  const router = useRouter();
  const [prevInitialSnapshot, setPrevInitialSnapshot] =
    useState<SafeSessionSnapshot>(initialSnapshot);
  const [snapshot, setSnapshot] =
    useState<SafeSessionSnapshot>(initialSnapshot);
  const [prevInitialLocale, setPrevInitialLocale] =
    useState<Locale>(initialLocale);
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [effectsEnabled, setEffectsEnabled] = useState<boolean>(
    initialEffectsEnabled
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (prevInitialSnapshot !== initialSnapshot) {
    setPrevInitialSnapshot(initialSnapshot);
    setSnapshot(initialSnapshot);
  }

  if (prevInitialLocale !== initialLocale) {
    setPrevInitialLocale(initialLocale);
    setLocaleState(initialLocale);
  }

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToast({ message, tone });
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 4200);
    },
    []
  );

  const applySnapshot = useCallback((next: SafeSessionSnapshot) => {
    setSnapshot(next);
  }, []);

  const mutateEndpoint = useCallback(
    async <T = Record<string, unknown>,>(
      url: string,
      payload: Record<string, unknown>,
      successMessage?: string,
      method: "POST" | "DELETE" = "POST"
    ): Promise<{ ok: boolean; data?: T; error?: string }> => {
      setIsSyncing(true);
      try {
        const res = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: method === "POST" ? JSON.stringify(payload) : undefined,
        });
        const data = (await res.json()) as {
          snapshot?: SafeSessionSnapshot;
          error?: string;
        } & T;

        if (!res.ok) {
          const errMsg = data.error ?? "Amalni bajarib bo‘lmadi.";
          notify(errMsg, "error");
          return { ok: false, error: errMsg };
        }

        if (data.snapshot) {
          setSnapshot(data.snapshot);
        }
        if (successMessage) {
          notify(successMessage, "success");
        }
        router.refresh();
        return { ok: true, data };
      } catch {
        const errMsg = "Server bilan bog‘lanishda xatolik yuz berdi.";
        notify(errMsg, "error");
        return { ok: false, error: errMsg };
      } finally {
        setIsSyncing(false);
      }
    },
    [notify, router]
  );

  const setLocale = useCallback(
    async (nextLocale: Locale) => {
      setLocaleState(nextLocale);
      await mutateEndpoint("/api/session", { locale: nextLocale });
    },
    [mutateEndpoint]
  );

  const toggleEffects = useCallback(async () => {
    const next = !effectsEnabled;
    setEffectsEnabled(next);
    await mutateEndpoint("/api/session", { effectsEnabled: next });
  }, [effectsEnabled, mutateEndpoint]);

  const messages = useMemo(() => getMessages(locale), [locale]);

  const value = useMemo<FamilyPlatformContextValue>(
    () => ({
      snapshot,
      locale,
      messages,
      effectsEnabled,
      currentUser: snapshot.currentUser,
      isSyncing,
      setLocale,
      toggleEffects,
      applySnapshot,
      mutateEndpoint,
      notify,
    }),
    [
      snapshot,
      locale,
      messages,
      effectsEnabled,
      isSyncing,
      setLocale,
      toggleEffects,
      applySnapshot,
      mutateEndpoint,
      notify,
    ]
  );

  return (
    <FamilyPlatformContext.Provider value={value}>
      {children}

      {/* Persistent Magical Christmas Music Player across all page navigations */}
      <ChristmasMusicPlayer messages={messages.music} />

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="mf-unwrap-reveal fixed right-4 bottom-4 left-4 z-50 flex items-center gap-3 rounded-2xl border border-[var(--mf-border-strong)] bg-[#06241b]/95 px-4 py-3 text-sm font-medium text-[var(--mf-fg)] shadow-2xl backdrop-blur-md sm:right-5 sm:bottom-5 sm:left-auto sm:max-w-sm"
        >
          {toast.tone === "error" ? (
            <AlertCircle
              className="h-4.5 w-4.5 shrink-0 text-rose-400"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="h-4.5 w-4.5 shrink-0 text-[var(--mf-gold-bright)]"
              aria-hidden="true"
            />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Yopish"
            className="rounded-lg p-1 text-[var(--mf-fg-muted)] hover:bg-white/10 hover:text-[var(--mf-fg)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </FamilyPlatformContext.Provider>
  );
}

export function useFamilyPlatform(): FamilyPlatformContextValue {
  const ctx = useContext(FamilyPlatformContext);
  if (!ctx) {
    throw new Error(
      "useFamilyPlatform() must be used inside <FamilyPlatformProvider>."
    );
  }
  return ctx;
}
