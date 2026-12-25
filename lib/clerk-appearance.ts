import { dark } from "@clerk/ui/themes";

export const clerkAppearance = {
  theme: dark,
  variables: {
    colorBackground: "var(--bg-surface)",
    colorInput: "var(--bg-elevated)",
    colorInputText: "var(--text-primary)",
    colorForeground: "var(--text-primary)",
    colorMutedForeground: "var(--text-muted)",
    colorNeutral: "var(--text-primary)",
    colorPrimary: "var(--accent-primary)",
    colorPrimaryForeground: "var(--bg-base)",
    colorDanger: "var(--state-error)",
    colorSuccess: "var(--state-success)",
    colorWarning: "var(--state-warning)",
    colorBorder: "var(--border-default)",
    colorRing: "var(--accent-primary)",
    borderRadius: "var(--radius)",
    fontFamily: "var(--font-geist-sans)",
  },
  elements: {
    cardBox: "rounded-2xl border border-surface-border shadow-none",
    card: "bg-surface",
    formFieldInput: "rounded-xl bg-elevated",
    formButtonPrimary: "rounded-xl font-medium shadow-none",
    socialButtonsBlockButton: "rounded-xl bg-elevated",
  },
};
