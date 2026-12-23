import type { Portfolio, Reference } from "../../domain/portfolio";
import {
  deleteMyReference,
  saveMyReference,
  type ReferenceSessionResponse,
} from "../../shared/api";
import { escapeHtml } from "../../shared/html";
import { renderPortfolioFooter } from "./portfolio-home";
import { renderPublicNav } from "./shared/public-navigation";
import * as publicStyles from "../../shared/styles/public";

export function renderReferenceCards(references: Reference[]): string {
  if (!references.length) return "";
  return `<div class="portfolio-reference-grid [display:grid] [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_260px),_1fr))] [gap:14px]">${references.map((reference) => `
    <article class="portfolio-reference-card [display:grid] [align-content:start] [gap:12px] [padding:20px] [border:1px_solid_var(--line)] [border-radius:var(--radius)] [background:var(--surface)]">
      <header class="[display:flex] [align-items:center] [gap:10px]">
        ${reference.authorPicture ? `<img src="${escapeHtml(reference.authorPicture)}" alt="" class="[width:38px] [height:38px] [border-radius:50%] [object-fit:cover]" loading="lazy" />` : ""}
        <b>${escapeHtml(reference.authorName)}</b>
      </header>
      <blockquote class="[margin:0] [white-space:pre-line] [color:var(--muted)] [font-size:12px] [line-height:1.75]">“${escapeHtml(reference.content)}”</blockquote>
    </article>
  `).join("")}</div>`;
}

export function renderReferenceSection(references: Reference[], title = "Recommendations"): string {
  return references.length
    ? `<section class="portfolio-references ${publicStyles.experiencePublicClasses}" aria-label="${escapeHtml(title)}"><div class="${publicStyles.publicSectionHeadingClasses}"><div><h2>${escapeHtml(title)}</h2></div></div>${renderReferenceCards(references)}</section>`
    : "";
}

export function renderReferencesPage(
  portfolio: Portfolio,
  slug: string,
  session: ReferenceSessionResponse,
  ownReference: Reference | null,
): string {
  const visibleReferences = portfolio.references ?? [];
  const user = session.user;
  const writerPanel = session.authenticated && user
    ? `<section class="reference-writer-panel [display:grid] [gap:12px] [max-width:760px] [margin:32px_auto] [padding:20px] [border:1px_solid_var(--line)] [border-radius:var(--radius)] [background:var(--surface)]">
        <div class="[display:flex] [align-items:center] [gap:10px]">${user.picture ? `<img src="${escapeHtml(user.picture)}" alt="" class="[width:36px] [height:36px] [border-radius:50%] [object-fit:cover]" />` : ""}<b>${escapeHtml(user.name)}</b><span class="[color:var(--muted)] [font-size:10px]">Signed in with Google</span></div>
        <form data-reference-form>
          <label>Your recommendation<textarea name="content" rows="6" minlength="20" maxlength="5000" required placeholder="Write at least 20 characters about your experience working with this person.">${escapeHtml(ownReference?.content ?? "")}</textarea></label>
          <div class="[display:flex] [flex-wrap:wrap] [gap:8px]"><button type="submit" class="portfolio-button">${ownReference ? "Save changes" : "Submit recommendation"}</button>${ownReference ? `<button type="button" class="button quiet" data-reference-delete>Delete my recommendation</button>` : ""}</div>
          <p class="[margin:0] [color:var(--muted)] [font-size:10px]">The portfolio owner reviews recommendations before they appear publicly.</p>
        </form>
        <p data-reference-status role="status" class="[margin:0] [font-size:11px]"></p>
      </section>`
    : `<section class="reference-writer-panel [max-width:760px] [margin:32px_auto] [padding:20px] [border:1px_solid_var(--line)] [border-radius:var(--radius)] [background:var(--surface)]">
        <h2 class="[margin-top:0]">Write a recommendation</h2>
        <p class="[color:var(--muted)] [font-size:12px] [line-height:1.7]">Sign in with Google to submit a recommendation. The portfolio owner will review it before it appears.</p>
        <a class="portfolio-button" href="/api/references/google/start?portfolio=${encodeURIComponent(slug)}">Continue with Google</a>
      </section>`;
  return `
    <div class="public-site ${portfolio.settings.flexibleLayout ? "flexible-layout" : ""} references-page section-background-${portfolio.settings.sectionBackgroundMode} ${publicStyles.publicSiteClasses}" style="--content-width:${portfolio.settings.contentWidth}px">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainPortfolioHomeClasses}">
        <section class="public-hero ${publicStyles.publicHeroClasses}">
          <div class="${publicStyles.heroCopyClasses}">
            <a class="public-back-link" href="/${encodeURIComponent(slug)}">← Back to portfolio</a>
            <h1>Recommendations</h1>
            <p>Words from people who have worked with me.</p>
          </div>
        </section>
        ${writerPanel}
        ${renderReferenceCards(visibleReferences)}
        ${visibleReferences.length ? "" : `<p class="[color:var(--muted)] [text-align:center] [font-size:12px]">No recommendations have been published yet.</p>`}
        ${renderPortfolioFooter(portfolio, slug)}
      </main>
      <div id="reference-status" role="status" aria-live="polite"></div>
    </div>
  `;
}

export function bindReferencesPage(root: HTMLElement, slug: string): void {
  const form = root.querySelector<HTMLFormElement>("[data-reference-form]");
  const status = root.querySelector<HTMLElement>("[data-reference-status]");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const textarea = form.querySelector<HTMLTextAreaElement>('[name="content"]');
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!textarea || !button) return;
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      await saveMyReference(slug, textarea.value);
      if (status) status.textContent = "Your recommendation was submitted or updated. The portfolio owner will review it.";
      button.textContent = "Save changes";
    } catch (error) {
      if (status) status.textContent = error instanceof Error ? error.message : "Could not save your recommendation.";
      button.textContent = "Try again";
    } finally {
      button.disabled = false;
    }
  });
  root.querySelector<HTMLButtonElement>("[data-reference-delete]")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    if (!(button instanceof HTMLButtonElement) || !window.confirm("Delete your recommendation?")) return;
    button.disabled = true;
    try {
      await deleteMyReference(slug);
      window.location.reload();
    } catch (error) {
      if (status) status.textContent = error instanceof Error ? error.message : "Could not delete your recommendation.";
      button.disabled = false;
    }
  });
}
