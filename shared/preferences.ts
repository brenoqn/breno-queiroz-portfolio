import type { Locale } from "./content";

export type Theme = "dark" | "light";

export const LOCALE_STORAGE_KEY = "bqtech-locale";
export const THEME_STORAGE_KEY = "bqtech-theme";
/** "reduced" when the visitor turned motion off in the site header. */
export const MOTION_STORAGE_KEY = "bqtech-motion";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * True when motion should stay still: the system asks for less motion, or the
 * visitor turned it off in the site (stored as html[data-motion="reduced"]).
 */
export function prefersReducedMotion(view: Window | null | undefined): boolean {
  if (!view) {
    return true;
  }

  return (
    view.document.documentElement.dataset["motion"] === "reduced" ||
    view.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

export function isLocale(value: unknown): value is Locale {
  return value === "pt" || value === "en";
}

export function isTheme(value: unknown): value is Theme {
  return value === "dark" || value === "light";
}

export function localizeUrl(url: string, locale: Locale): string {
  const hashIndex = url.indexOf("#");
  const hash = hashIndex >= 0 ? url.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
  const queryIndex = withoutHash.indexOf("?");
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : "";
  const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;

  let localizedPath: string;

  if (locale === "en") {
    if (
      path.startsWith("/en/projects/") ||
      path === "/en/resume" ||
      path === "/en/accessibility"
    ) {
      localizedPath = path;
    } else if (path === "/curriculo") {
      localizedPath = "/en/resume";
    } else if (path === "/acessibilidade") {
      localizedPath = "/en/accessibility";
    } else if (path.startsWith("/projetos/")) {
      localizedPath = path.replace(/^\/projetos\//, "/en/projects/");
    } else {
      localizedPath = "/en";
    }
  } else if (path.startsWith("/en/projects/")) {
    localizedPath = path.replace(/^\/en\/projects\//, "/projetos/");
  } else if (path === "/en/resume") {
    localizedPath = "/curriculo";
  } else if (path === "/en/accessibility") {
    localizedPath = "/acessibilidade";
  } else if (
    path.startsWith("/projetos/") ||
    path === "/curriculo" ||
    path === "/acessibilidade"
  ) {
    localizedPath = path;
  } else {
    localizedPath = "/";
  }

  return `${localizedPath}${query}${hash}`;
}
