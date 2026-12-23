import { escapeHtml } from "../../../shared/html";

type PublicPageHeaderOptions = {
  backHref: string;
  backText: string;
  title?: string;
  summary?: string;
  description?: string;
  alignment: "left" | "center" | "right";
};

export function renderPublicPageHeader({
  backHref,
  backText,
  title,
  summary,
  description,
  alignment,
}: PublicPageHeaderOptions): string {
  return `
    <header class="public-page-heading page-heading-align-${alignment}">
      <a class="public-page-back" href="${escapeHtml(backHref)}">← ${escapeHtml(backText)}</a>
      <div class="public-page-heading-content">
        ${title ? `<h1>${escapeHtml(title)}</h1>` : ""}
        ${summary ? `<p class="public-page-summary">${escapeHtml(summary)}</p>` : ""}
        ${description ? `<p>${escapeHtml(description)}</p>` : ""}
      </div>
    </header>
  `;
}
