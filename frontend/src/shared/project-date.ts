import type { Project, Settings } from "../domain/portfolio";

type ProjectDateFormat = Settings["projectDateFormat"];

export function formatPortfolioDate(value: string, format: ProjectDateFormat): string {
  if (!value) return "";
  const [year = "", month = "", day = ""] = value.split("-");
  if (!/^\d{4}$/.test(year)) return value;
  if (format === "YYYY") return year;
  if (!/^\d{2}$/.test(month)) return value;
  if (format === "MM/YY") return `${month}/${year.slice(-2)}`;
  if (format === "MM-YYYY") return `${month}-${year}`;
  if (format === "MM.YYYY") return `${month}.${year}`;
  if (format === "MMM YYYY") {
    const date = new Date(`${year}-${month}-01T00:00:00`);
    return Number.isNaN(date.getTime())
      ? `${month}/${year}`
      : new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(date);
  }
  if (format === "MM/DD/YYYY") return `${month}/${day}/${year}`;
  if (format === "YYYY-MM-DD") return value;
  return /^\d{2}$/.test(day) ? `${day}/${month}/${year}` : value;
}

export function projectDateLabel(project: Project, format: ProjectDateFormat): string {
  const start = formatPortfolioDate(project.startDate || project.date, format);
  const end = formatPortfolioDate(project.endDate ?? "", format);
  if (!start) return end;
  return end && end !== start ? `${start} – ${end}` : start;
}

export function dateRangeLabel(startDate: string, endDate: string, format: ProjectDateFormat): string {
  const start = formatPortfolioDate(startDate, format);
  const end = formatPortfolioDate(endDate, format);
  if (!start) return end;
  return end && end !== start ? `${start} – ${end}` : start;
}
