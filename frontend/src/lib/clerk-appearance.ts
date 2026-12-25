import { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type ClerkAppearance = NonNullable<ComponentProps<typeof ClerkProvider>["appearance"]>;

export const clerkAppearance = {
  variables: {
    colorPrimary: "#244fdb",
    colorForeground: "#171817",
    colorMutedForeground: "#696c65",
    colorBackground: "#fbfbf8",
    colorInput: "#f5f5f0",
    colorInputForeground: "#171817",
    colorNeutral: "#555953",
    colorBorder: "#dcded8",
    borderRadius: "4px",
    fontFamily: "Arial, Helvetica, sans-serif",
  },
  elements: {
    card: "auth-clerk-card",
    headerTitle: "auth-clerk-title",
    headerSubtitle: "auth-clerk-subtitle",
    socialButtonsBlockButton: "auth-clerk-social-button",
    socialButtonsBlockButtonText: "auth-clerk-social-text",
    dividerLine: "auth-clerk-divider",
    dividerText: "auth-clerk-divider-text",
    formFieldRow: "auth-clerk-field",
    formFieldLabel: "auth-clerk-label",
    formFieldInput: "auth-clerk-input",
    formFieldAction: "auth-clerk-action",
    formButtonPrimary: "auth-clerk-primary-button",
    footerActionText: "auth-clerk-footer-text",
    footerActionLink: "auth-clerk-link",
    formFieldErrorText: "auth-clerk-error",
    alertText: "auth-clerk-alert",
  },
} satisfies ClerkAppearance;
