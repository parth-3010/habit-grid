import { useCallback, useEffect, useState } from "react";

const THEME_KEY = "habitgrid-theme";
const THEME_PREFERENCES = ["auto", "light", "dark"];

function systemPrefersDark() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function readPreference() {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    return THEME_PREFERENCES.includes(stored) ? stored : "auto";
  } catch (error) {
    return "auto";
  }
}

function resolveDark(preference) {
  return preference === "dark" || (preference === "auto" && systemPrefersDark());
}

/**
 * Theme preference is one of "auto" | "light" | "dark" and is persisted
 * under the same key the original vanilla app used, so returning visitors
 * keep their choice. The resolved theme is applied via the `.dark` class.
 */
export function useTheme() {
  const [preference, setPreferenceState] = useState(readPreference);
  const [dark, setDark] = useState(() => resolveDark(readPreference()));

  useEffect(() => {
    const apply = () => {
      const isDark = resolveDark(preference);
      setDark(isDark);
      document.documentElement.classList.toggle("dark", isDark);
    };

    apply();

    try {
      window.localStorage.setItem(THEME_KEY, preference);
    } catch (error) {
      // Storage unavailable — theme still works for this visit.
    }

    if (preference === "auto") {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      media.addEventListener("change", apply);
      return () => media.removeEventListener("change", apply);
    }
  }, [preference]);

  const setPreference = useCallback((value) => {
    if (THEME_PREFERENCES.includes(value)) setPreferenceState(value);
  }, []);

  return { preference, setPreference, dark };
}
