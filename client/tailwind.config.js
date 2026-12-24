const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  // A tap on a phone must not leave the hover look behind.
  future: { hoverOnlyWhenSupported: true },
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    // Nothing on the site is smaller than 14px, so there is no "xs" step.
    fontSize: {
      sm: ["0.875rem", { lineHeight: "1.5" }],
      base: ["1rem", { lineHeight: "1.6" }],
      lg: ["1.125rem", { lineHeight: "1.55" }],
      xl: ["1.375rem", { lineHeight: "1.4" }],
      "2xl": ["1.75rem", { lineHeight: "1.3" }],
      "3xl": ["clamp(2rem, 1.6rem + 1.8vw, 2.75rem)", { lineHeight: "1.18" }],
      "4xl": ["clamp(2.25rem, 1.5rem + 3.4vw, 4rem)", { lineHeight: "1.12" }],
      "5xl": ["clamp(2.75rem, 1.4rem + 6vw, 6rem)", { lineHeight: "1.04" }],
      win: ["clamp(3.5rem, 1.2rem + 9.5vw, 9rem)", { lineHeight: "0.98" }],
      "6xl": ["clamp(5.5rem, 2rem + 16vw, 14rem)", { lineHeight: "0.95" }],
    },
    borderRadius: {
      none: "0",
      sm: "3px",
      DEFAULT: "5px",
      full: "9999px",
    },
    boxShadow: { none: "none" },
    extend: {
      colors: {
        page: token("page"),
        raised: token("raised"),
        ink: token("ink"),
        strong: token("strong"),
        muted: token("muted"),
        line: token("line"),
        edge: token("edge"),
        action: token("action"),
        "action-hover": token("action-hover"),
        "on-action": token("on-action"),
        accent: token("accent"),
        ok: token("ok"),
        wait: token("wait"),
        bad: token("bad"),
        ember: token("ember"),
      },
      fontFamily: {
        sans: ["Lexend Variable", "Lexend Fallback", "system-ui", "sans-serif"],
      },
      fontWeight: { extralight: "200", light: "300", normal: "400" },
      maxWidth: { page: "64rem", wide: "80rem", text: "38rem" },
      minHeight: { touch: "2.75rem" },
      minWidth: { touch: "2.75rem" },
      transitionDuration: { DEFAULT: "150ms" },
      transitionTimingFunction: { DEFAULT: "cubic-bezier(0.4, 0, 0.2, 1)" },
    },
  },
  plugins: [],
};
