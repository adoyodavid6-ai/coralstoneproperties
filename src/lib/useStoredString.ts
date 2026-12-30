"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGE = "vpl:storage";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage blocked, such as in some private modes
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE, onChange);
  };
}

/** Save a value in this browser and tell every component that reads it. */
export function writeStored(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage blocked: nothing to keep */
  }
  window.dispatchEvent(new Event(CHANGE));
}

/** A value kept in this browser. Null on the server and before it is set. */
export function useStoredString(key: string): [string | null, (value: string) => void] {
  const value = useSyncExternalStore(subscribe, () => read(key), () => null);
  const set = useCallback((next: string) => writeStored(key, next), [key]);
  return [value, set];
}

/** A stored JSON list, or an empty one when missing or malformed. */
export function parseList<T>(raw: string | null): T[] {
  try {
    const value = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
