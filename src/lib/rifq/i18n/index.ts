import { useEffect, useMemo, useState } from "react";

import { useDb } from "../store";
import type { Lang } from "../types";
import { fr } from "./fr";

export type Key = keyof typeof fr;
export type Dict = Record<Key, string>;
type Vars = Record<string, string | number>;

const DICTS: Partial<Record<Lang, Dict>> = { fr };
const LOADERS: Partial<Record<Lang, () => Promise<Dict>>> = {
  ar: async () => (await import("./ar")).ar,
  ary: async () => (await import("./ary")).ary,
  en: async () => (await import("./en")).en,
  es: async () => (await import("./es")).es,
  zgh: async () => (await import("./zgh")).zgh,
};
const PENDING = new Map<Lang, Promise<void>>();

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "fr", label: "Français", short: "FR" },
  { id: "ar", label: "العربية", short: "ع" },
  { id: "ary", label: "الدارجة", short: "دا" },
  { id: "en", label: "English", short: "EN" },
  { id: "es", label: "Español", short: "ES" },
  { id: "zgh", label: "ⵜⴰⵎⴰⵣⵉⵖⵜ", short: "ⵜⵉⴼ" },
];

export const isRtl = (lang: Lang): boolean => lang === "ar" || lang === "ary";

function loadDictionary(lang: Lang): Promise<void> {
  if (DICTS[lang]) return Promise.resolve();
  const pending = PENDING.get(lang);
  if (pending) return pending;
  const loader = LOADERS[lang];
  if (!loader)
    return Promise.reject(new Error(`No translation dictionary is configured for ${lang}.`));
  const request = loader()
    .then((dict) => {
      DICTS[lang] = dict;
    })
    .finally(() => PENDING.delete(lang));
  PENDING.set(lang, request);
  return request;
}

export function translate(lang: Lang, key: Key, vars?: Vars): string {
  let out = (DICTS[lang] ?? fr)[key];
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

export function useT() {
  const lang = useDb("settings").lang;
  const [, setRevision] = useState(0);
  useEffect(() => {
    if (DICTS[lang]) return;
    let active = true;
    void loadDictionary(lang)
      .then(() => {
        if (active) setRevision((revision) => revision + 1);
      })
      .catch((error: unknown) => {
        console.error(`[RIFQ translations] Could not load ${lang}.`, error);
        if (active) setRevision((revision) => revision + 1);
      });
    return () => {
      active = false;
    };
  }, [lang]);
  return useMemo(
    () => ({
      lang,
      dir: isRtl(lang) ? ("rtl" as const) : ("ltr" as const),
      t: (key: Key, vars?: Vars) => translate(lang, key, vars),
    }),
    [lang, DICTS[lang]],
  );
}
