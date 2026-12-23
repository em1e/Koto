import type { Category, Portfolio, Reference } from "../../domain/portfolio";
import { escapeHtml } from "../../shared/html";

function categoryLabel(category: Category, categories: Category[]): string {
  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? `${parent.name} / ${category.name}` : category.name;
}

export function renderReferencesTab(portfolio: Portfolio): string {
  const references = portfolio.references ?? [];
  if (!portfolio.settings.showRecommendations) {
    return `<section class="editor-section"><h1>References</h1><p class="editor-empty">Recommendations are disabled for this portfolio. Enable them in Settings → Navbar to show the recommendations page and accept new submissions.</p></section>`;
  }
  if (!references.length) {
    return `<section class="editor-section"><h1>References</h1><p class="editor-empty">References submitted by visitors will appear here for review.</p></section>`;
  }
  return `
    <section class="editor-section [display:grid] [gap:16px]">
      <header><h1>References</h1><p>Approve references, choose where they appear, or remove them.</p></header>
      ${references.map((reference) => renderReference(reference, portfolio.categories)).join("")}
    </section>
  `;
}

function renderReference(reference: Reference, categories: Category[]): string {
  const categoryChoices = categories.map((category) => `
    <label class="[display:flex] [align-items:center] [gap:7px] [font-size:11px]">
      <input type="checkbox" data-reference-category value="${escapeHtml(category.id)}" ${reference.categoryIds.includes(category.id) ? "checked" : ""} />
      ${escapeHtml(categoryLabel(category, categories))}
    </label>
  `).join("");
  return `
    <article class="reference-editor-card [display:grid] [gap:12px] [padding:16px] [border:1px_solid_var(--line)] [border-radius:10px] [background:var(--surface)]" data-reference-id="${escapeHtml(reference.id)}">
      <header class="[display:flex] [align-items:center] [gap:10px]">
        ${reference.authorPicture ? `<img src="${escapeHtml(reference.authorPicture)}" alt="" class="[width:38px] [height:38px] [border-radius:50%] [object-fit:cover]" />` : ""}
        <div><h2 class="[margin:0] [font-size:14px]">${escapeHtml(reference.authorName)}</h2><p class="[margin:4px_0_0] [color:var(--muted)] [font-size:10px]">Submitted ${escapeHtml(reference.createdAt ?? "")}</p></div>
      </header>
      <p class="[margin:0] [white-space:pre-line] [line-height:1.6]">${escapeHtml(reference.content)}</p>
      <label class="[display:flex] [align-items:center] [gap:8px]"><input type="checkbox" data-reference-visible ${reference.visible ? "checked" : ""} /> Show on portfolio</label>
      <label class="[display:flex] [align-items:center] [gap:8px]"><input type="checkbox" data-reference-homepage ${reference.showOnHomepage ? "checked" : ""} /> Feature on homepage</label>
      <fieldset class="[display:grid] [gap:7px]"><legend>Categories</legend>${categoryChoices || `<span class="[color:var(--muted)] [font-size:10px]">Add categories to assign this reference.</span>`}</fieldset>
      <div class="[display:flex] [gap:8px]">
        <button type="button" class="button primary" data-action="save-reference-settings" data-id="${escapeHtml(reference.id)}">Save display settings</button>
        <button type="button" class="button quiet" data-action="delete-reference" data-id="${escapeHtml(reference.id)}">Delete reference</button>
      </div>
    </article>
  `;
}
