import type { Category, Portfolio, Reference } from "../../domain/portfolio";
import { escapeHtml } from "../../shared/html";

function categoryLabel(category: Category, categories: Category[]): string {
  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? `${parent.name} / ${category.name}` : category.name;
}

export function renderReferencesTab(portfolio: Portfolio): string {
  const references = portfolio.references ?? [];
  if (!portfolio.settings.showRecommendations) {
    return `<section class="references-editor tab-page"><header class="references-editor-heading"><div><h1>References</h1><p>Review and manage visitor recommendations.</p></div></header><div class="references-editor-empty"><b>Recommendations are disabled</b><p>Enable them in Settings → Navbar to show the recommendations page and accept new submissions.</p></div></section>`;
  }
  if (!references.length) {
    return `<section class="references-editor tab-page"><header class="references-editor-heading"><div><h1>References</h1><p>Review and manage visitor recommendations.</p></div></header><div class="references-editor-empty"><b>No recommendations yet</b><p>Recommendations submitted by visitors will appear here for review.</p></div></section>`;
  }
  return `
    <section class="references-editor tab-page">
      <header class="references-editor-heading"><div><h1>References</h1><p>Approve recommendations, choose where they appear, or remove them.</p></div></header>
      ${references.map((reference) => renderReference(reference, portfolio.categories)).join("")}
    </section>
  `;
}

function renderReference(reference: Reference, categories: Category[]): string {
  const categoryChoices = categories.map((category) => `
    <label class="reference-category-choice">
      <input type="checkbox" data-reference-category value="${escapeHtml(category.id)}" ${reference.categoryIds.includes(category.id) ? "checked" : ""} />
      ${escapeHtml(categoryLabel(category, categories))}
    </label>
  `).join("");
  return `
    <article class="reference-editor-card" data-reference-id="${escapeHtml(reference.id)}">
      <header class="reference-editor-author">
        ${reference.authorPicture ? `<img src="${escapeHtml(reference.authorPicture)}" alt="" loading="lazy" />` : ""}
        <div><h2>${escapeHtml(reference.authorName)}</h2><p>Submitted ${escapeHtml(reference.createdAt ?? "")}</p></div>
      </header>
      <blockquote>${escapeHtml(reference.content)}</blockquote>
      <div class="reference-editor-toggles">
        <label><input type="checkbox" data-reference-visible ${reference.visible ? "checked" : ""} /> Show on portfolio</label>
        <label><input type="checkbox" data-reference-homepage ${reference.showOnHomepage ? "checked" : ""} /> Feature on homepage</label>
      </div>
      <fieldset class="reference-editor-categories"><legend>Show under categories</legend>${categoryChoices || `<span class="reference-editor-no-categories">Add categories to assign this recommendation.</span>`}</fieldset>
      <div class="reference-editor-actions">
        <button type="button" class="button primary" data-action="save-reference-settings" data-id="${escapeHtml(reference.id)}">Save display settings</button>
        <button type="button" class="button quiet" data-action="delete-reference" data-id="${escapeHtml(reference.id)}">Delete reference</button>
      </div>
    </article>
  `;
}
