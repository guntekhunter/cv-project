export function DateFormater(
  dateString: string,
  lang: string = "indonesia"
): string {
  if (!dateString) return "";

  const date = new Date(dateString);

  // normalize to lowercase
  const normalizedLang = lang.toLowerCase();

  // support both “english” and “inggris”
  const locale =
    normalizedLang === "english" || normalizedLang === "inggris"
      ? "en-US"
      : "id-ID";

  return date.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}
