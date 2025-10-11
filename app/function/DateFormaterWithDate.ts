export function DateFormaterWithDate(
  dateString: string,
  lang: "indonesia" | "english" = "indonesia"
): string {
  if (!dateString) return ""; // handle empty/null

  const date = new Date(dateString);

  // pakai locale sesuai param
  const locale = lang === "english" ? "en-US" : "id-ID";

  return date.toLocaleDateString(locale, {
    day: "numeric", // 👈 show day
    month: "long", // full month name
    year: "numeric", // full year
  });
}
