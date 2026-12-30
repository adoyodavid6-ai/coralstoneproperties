"use client";

import { createContext, useContext, useEffect } from "react";
import type { DisplayCurrency } from "@/lib/types";
import { useStoredString } from "@/lib/useStoredString";
import { translate, type Locale } from "./dictionaries";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  currency: DisplayCurrency;
  setCurrency: (c: DisplayCurrency) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  // Server renders EN / local prices; the visitor's choice applies after hydration.
  const [storedLocale, storeLocale] = useStoredString("vpl.locale");
  const [storedCurrency, storeCurrency] = useStoredString("vpl.currency");
  const locale: Locale = storedLocale === "sw" ? "sw" : "en";
  const currency: DisplayCurrency =
    storedCurrency === "USD" || storedCurrency === "GBP" ? storedCurrency : "local";

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = (l: Locale) => storeLocale(l);
  const setCurrency = (c: DisplayCurrency) => storeCurrency(c);

  const t = (key: string) => translate(locale, key);

  return (
    <LocaleContext.Provider
      value={{ locale, setLocale, currency, setCurrency, t }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}
