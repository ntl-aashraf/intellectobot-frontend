interface SetThemeFunction {
  (theme: "light" | "dark" | "system"): void;
}

function toggleTheme(
  theme: "light" | "dark" | "system",
  setTheme: SetThemeFunction
) {
  if (theme === "dark") {
    setTheme("light");
  } else if (theme === "light") {
    setTheme("dark");
  }
}

export { toggleTheme };
