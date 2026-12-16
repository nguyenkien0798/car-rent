import { getCookie } from "cookies-next";

export type AppLocale = "en" | "vi";

/**
 * Resolves the active locale in priority order:
 * 1. Explicit `lang` argument (used by Server Components / SSR fetchers)
 * 2. Current URL prefix on the client (`/en/...` or `/vi/...`)
 * 3. `locale` cookie
 * 4. Default `"vi"`
 */
export const resolveLocale = (explicitLang?: string): AppLocale => {
  if (explicitLang) {
    return explicitLang.toLowerCase().startsWith("en") ? "en" : "vi";
  }

  if (typeof window !== "undefined") {
    const match = window.location.pathname.match(/^\/(en|vi)(\/|$)/);
    if (match?.[1]) {
      return match[1] as AppLocale;
    }
  }

  const cookieLocale = getCookie("locale");
  if (
    typeof cookieLocale === "string" &&
    cookieLocale.toLowerCase().startsWith("en")
  ) {
    return "en";
  }

  return "vi";
};

export const getAcceptLanguageHeader = (explicitLang?: string): string =>
  resolveLocale(explicitLang) === "en" ? "en-US" : "vi";
