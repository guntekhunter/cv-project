export function DateFormater(dateString: string, lang?: string | null): string {
  if (!dateString) return "";

  const date = new Date(dateString);

  // ✅ safely handle null / undefined / non-string
  const normalizedLang =
    typeof lang === "string" ? lang.toLowerCase() : "indonesia";

  const locale =
    normalizedLang === "english" || normalizedLang === "inggris"
      ? "en-US"
      : "id-ID";

  return date.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}
