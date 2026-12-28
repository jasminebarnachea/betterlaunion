"use client";

import { createContext, useContext, type ReactNode } from "react";

type MessageTree = Record<string, Record<string, string>>;

const LocaleContext = createContext<{
  locale?: string;
  messages?: MessageTree;
}>({});

export function LocaleProvider({
  locale,
  messages,
  children,
}: {
  locale?: string;
  messages?: MessageTree;
  children: ReactNode;
}) {
  return (
    <LocaleContext.Provider value={{ locale, messages }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}

export function useMessages(
  namespace: string,
  defaults: Record<string, string>,
  overrides?: Partial<Record<string, string>>,
) {
  const { messages } = useContext(LocaleContext);
  const merged = {
    ...defaults,
    ...(messages?.[namespace] ?? {}),
    ...(overrides ?? {}),
  };
  return (key: string) => merged[key] ?? defaults[key] ?? key;
}
