"use client";

import { useEffect } from "react";

const RELOAD_KEY_PREFIX = "financas-zen:chunk-reloaded";

function getErrorMessage(reason: unknown): string {
  if (typeof reason === "string") return reason;
  if (reason instanceof Error) return reason.message;
  if (reason && typeof reason === "object" && "message" in reason) {
    const maybeMessage = (reason as { message?: unknown }).message;
    return typeof maybeMessage === "string" ? maybeMessage : "";
  }
  return "";
}

function isChunkLoadFailure(reason: unknown): boolean {
  const message = getErrorMessage(reason).toLowerCase();
  if (!message) return false;

  return (
    message.includes("chunkloaderror") ||
    message.includes("loading chunk") ||
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("/_next/static/chunks/")
  );
}

function reloadOncePerBuild() {
  if (typeof window === "undefined") return;

  const buildId = (window as unknown as { __NEXT_DATA__?: { buildId?: string } }).__NEXT_DATA__?.buildId ?? "unknown";
  const key = `${RELOAD_KEY_PREFIX}:${buildId}`;
  if (window.sessionStorage.getItem(key) === "1") return;

  window.sessionStorage.setItem(key, "1");

  const separator = window.location.search ? "&" : "?";
  const bustedUrl = `${window.location.pathname}${window.location.search}${separator}chunk-reload=${Date.now()}${window.location.hash}`;
  window.location.replace(bustedUrl);
}

export function ChunkLoadRecovery() {
  useEffect(() => {
    const onError = (event: Event) => {
      const target = event.target as HTMLScriptElement | null;
      if (target && typeof target.src === "string" && target.src.includes("/_next/static/chunks/")) {
        reloadOncePerBuild();
        return;
      }

      const errorEvent = event as ErrorEvent;
      if (isChunkLoadFailure(errorEvent.error ?? errorEvent.message)) {
        reloadOncePerBuild();
      }
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadFailure(event.reason)) {
        reloadOncePerBuild();
      }
    };

    window.addEventListener("error", onError, true);
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () => {
      window.removeEventListener("error", onError, true);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  return null;
}
