"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Music2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { AppMessages } from "@/i18n/messages";

interface ChristmasMusicPlayerProps {
  messages: AppMessages["music"];
}

const CONSENT_STORAGE_KEY = "mf_music_consent";
const VOLUME_STORAGE_KEY = "mf_music_volume";
const MUSIC_EVENT = "mf-music-storage-change";

type ConsentValue = "unknown" | "accepted" | "declined";

function subscribeMusicPrefs(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(MUSIC_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(MUSIC_EVENT, callback);
  };
}

function getConsentSnapshot(): ConsentValue {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "accepted" || val === "declined") {
      return val;
    }
  } catch {
    // Ignore storage errors
  }
  return "unknown";
}

function getVolumeSnapshot(): number {
  try {
    const val = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (val) {
      const parsed = Number(val);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return 0.35;
}

export function ChristmasMusicPlayer({ messages }: ChristmasMusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const consentChoice = useSyncExternalStore<ConsentValue>(
    subscribeMusicPrefs,
    getConsentSnapshot,
    () => "unknown"
  );
  const volume = useSyncExternalStore<number>(
    subscribeMusicPrefs,
    getVolumeSnapshot,
    () => 0.35
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  function writeConsent(value: "accepted" | "declined") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, value);
      window.dispatchEvent(new Event(MUSIC_EVENT));
    } catch {
      // Ignore storage error
    }
  }

  async function startPlayback() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    try {
      audio.volume = volume;
      audio.muted = isMuted;
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }

  function pausePlayback() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.pause();
    setIsPlaying(false);
  }

  function handleAcceptPrompt() {
    writeConsent("accepted");
    void startPlayback();
  }

  function handleDeclinePrompt() {
    writeConsent("declined");
    pausePlayback();
  }

  function handleTogglePlay() {
    if (consentChoice !== "accepted") {
      writeConsent("accepted");
    }
    if (isPlaying) {
      pausePlayback();
    } else {
      void startPlayback();
    }
  }

  function handleVolumeChange(nextVal: number) {
    if (nextVal > 0 && isMuted) {
      setIsMuted(false);
    }
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(nextVal));
      window.dispatchEvent(new Event(MUSIC_EVENT));
    } catch {
      // Ignore
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/christmas-magic.wav"
        loop
        preload="metadata"
      />

      {consentChoice === "unknown" ? (
        <div
          role="dialog"
          aria-label={messages.promptTitle}
          className="mf-glass-panel mf-unwrap-reveal fixed right-4 bottom-4 left-4 z-40 rounded-3xl border border-[var(--mf-border-strong)] p-5 shadow-2xl sm:right-auto sm:bottom-5 sm:left-5 sm:max-w-sm"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--mf-border-strong)] bg-[var(--mf-gold)]/15 text-[var(--mf-gold-bright)]">
                <Music2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-serif text-lg font-semibold text-[var(--mf-gold-bright)]">
                {messages.promptTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleDeclinePrompt}
              aria-label={messages.declineButton}
              className="rounded-lg p-1 text-[var(--mf-fg-muted)] hover:bg-white/10 hover:text-[var(--mf-fg)] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-2.5 text-xs leading-relaxed text-[var(--mf-fg-muted)]">
            {messages.promptDescription}
          </p>

          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleAcceptPrompt}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] px-3.5 py-2 text-xs font-semibold text-[#041812] shadow-md transition hover:brightness-105 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{messages.acceptButton}</span>
            </button>
            <button
              type="button"
              onClick={handleDeclinePrompt}
              className="rounded-xl border border-[var(--mf-border)] px-3 py-2 text-xs font-medium text-[var(--mf-fg-muted)] transition hover:bg-white/5 hover:text-[var(--mf-fg)] cursor-pointer"
            >
              {messages.declineButton}
            </button>
          </div>
        </div>
      ) : null}

      <div
        aria-label={messages.controlsAria}
        className="mf-glass-panel fixed bottom-4 left-4 z-30 flex items-center gap-2 rounded-2xl border border-[var(--mf-border-strong)] px-3 py-2 shadow-xl sm:bottom-5 sm:left-5 sm:gap-2.5"
        style={{
          display: consentChoice === "unknown" ? "none" : "flex",
        }}
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? messages.pause : messages.play}
          title={isPlaying ? messages.pause : messages.play}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-r from-[#E8C868] to-[#C29727] text-[#041812] shadow-sm transition hover:brightness-105 cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
          )}
        </button>

        <div className="hidden pr-1 leading-tight sm:flex sm:flex-col">
          <span className="text-[11px] font-semibold text-[var(--mf-gold-bright)]">
            {isPlaying ? messages.nowPlaying : messages.pausedLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-label={isMuted ? messages.unmute : messages.mute}
          title={isMuted ? messages.unmute : messages.mute}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--mf-border)] text-[var(--mf-fg-muted)] transition hover:border-[var(--mf-gold)] hover:text-[var(--mf-fg)] cursor-pointer"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="h-4 w-4 text-rose-300" aria-hidden="true" />
          ) : (
            <Volume2
              className="h-4 w-4 text-[var(--mf-gold-bright)]"
              aria-hidden="true"
            />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={isMuted ? 0 : volume}
          onChange={(e) => handleVolumeChange(Number(e.target.value))}
          aria-label={messages.volume}
          className="h-1.5 w-20 cursor-pointer accent-[#D4AF37]"
        />
      </div>
    </>
  );
}
