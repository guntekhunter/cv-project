export function DateFormater(
  dateString: string,
  lang: "indonesia" | "english" = "indonesia"
): string {
  if (!dateString) return ""; // handle empty/null

  const date = new Date(dateString);

  // pakai locale sesuai param
  const locale = lang === "english" ? "en-US" : "id-ID";

  return date.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
}
