export const locales = ["en", "fr"] as const;
export type TLocale = (typeof locales)[number];
export const defaultLocale: TLocale = "fr";
