import { browser } from "$app/environment";

const THEME_KEY = "theme";

const getInitialDark = () => {
  if (!browser) return false;
  return document.documentElement.classList.contains("dark");
};

let isDark = $state(getInitialDark());

const applyTheme = (dark) => {
  isDark = dark;
  if (!browser) return;

  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    // Ignore storage errors
  }
};

export const useThemeState = () => {
  return {
    get isDark() {
      return isDark;
    },
    toggle() {
      applyTheme(!isDark);
    },
    setDark(dark) {
      applyTheme(Boolean(dark));
    },
  };
};
