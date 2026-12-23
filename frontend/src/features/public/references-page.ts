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
      ${reference.createdAt ? `<time class="reference-date [color:var(--muted)] [font-size:9px]" datetime="${escapeHtml(reference.createdAt)}">${escapeHtml(new Date(reference.createdAt).toLocaleDateString())}</time>` : ""}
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
  const recommendationsEnabled = portfolio.settings.showRecommendations;
  const user = session.user;
  const writerPanel = !recommendationsEnabled
    ? ""
    : session.authenticated && user
    ? `<section class="reference-writer-panel [display:grid] [gap:12px] [max-width:760px] [margin:32px_auto] [padding:20px] [border:1px_solid_var(--line)] [border-radius:var(--radius)] [background:var(--surface)]">
        <div class="[display:flex] [align-items:center] [gap:10px]">${user.picture ? `<img src="${escapeHtml(user.picture)}" alt="" class="[width:36px] [height:36px] [border-radius:50%] [object-fit:cover]" />` : ""}<b>${escapeHtml(user.name)}</b><span class="[color:var(--muted)] [font-size:10px]">Signed in with Google</span></div>
        <form data-reference-form>
          <label>Your recommendation<textarea name="content" rows="6" minlength="20" maxlength="5000" required placeholder="Write at least 20 characters about your experience working with this person.">${escapeHtml(ownReference?.content ?? "")}</textarea></label>
          <div class="[display:flex] [flex-wrap:wrap] [gap:8px]"><button type="submit" class="portfolio-button">${ownReference ? "Save changes" : "Submit recommendation"}</button>${ownReference ? `<button type="button" class="button quiet" data-reference-delete>Delete my recommendation</button>` : ""}</div>
          <aside class="google-data-notice [margin:0] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:color-mix(in_srgb,_var(--surface)_92%,_var(--accent))] [color:var(--muted)] [font-size:10px] [line-height:1.6]">
            <b class="[color:var(--ink)]">Google profile and privacy</b><br />
            Koto receives your Google profile name, profile photo URL, and a provider identifier so you can return to edit or delete your recommendation. Koto does not request or store your email. Your name and photo appear with your recommendation only if the portfolio owner approves it. Your Google data is not used for advertising or shared with other services. You or the portfolio owner can delete the recommendation. Read the <a href="/privacy_policy">Koto Privacy Policy</a> and <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Google API Services User Data Policy</a>.
          </aside>
          <p class="[margin:0] [color:var(--muted)] [font-size:10px]">The portfolio owner reviews recommendations before they appear publicly.</p>
        </form>
        <p data-reference-status role="status" class="[margin:0] [font-size:11px]"></p>
      </section>`
    : `<section class="reference-writer-panel [max-width:760px] [margin:32px_auto] [padding:20px] [border:1px_solid_var(--line)] [border-radius:var(--radius)] [background:var(--surface)]">
        <h2 class="[margin-top:0]">Write a recommendation</h2>
        <p class="[color:var(--muted)] [font-size:12px] [line-height:1.7]">Sign in with Google to submit a recommendation. The portfolio owner will review it before it appears.</p>
        <aside class="google-data-notice [margin:0_0_12px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [color:var(--muted)] [font-size:10px] [line-height:1.6]">
          Google sign-in shares your profile name, photo URL, and a provider identifier with Koto so you can manage your recommendation. Koto does not request your email. Profile details appear only with an approved recommendation; data is not used for ads or shared with other services. You can delete your recommendation later. See our <a href="/privacy_policy">Privacy Policy</a> and <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Google API Services User Data Policy</a>.
        </aside>
        <a class="portfolio-button" href="/api/references/google/start?portfolio=${encodeURIComponent(slug)}">Continue with Google</a>
      </section>`;
  return `
    <div class="public-site ${portfolio.settings.flexibleLayout ? "flexible-layout" : ""} references-page section-background-${portfolio.settings.sectionBackgroundMode} ${publicStyles.publicSiteClasses}" style="--content-width:${portfolio.settings.contentWidth}px">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainPortfolioHomeClasses} references-layout-${portfolio.settings.referencesPageLayout}">
        <section class="public-hero ${publicStyles.publicHeroClasses}">
          <div class="${publicStyles.heroCopyClasses}">
            <a class="public-back-link" href="/${encodeURIComponent(slug)}">← Back to portfolio</a>
            <h1>${escapeHtml(portfolio.settings.referencesPageTitle || "Recommendations")}</h1>
            ${portfolio.settings.referencesPageShowIntroduction && portfolio.settings.referencesPageDescription ? `<p>${escapeHtml(portfolio.settings.referencesPageDescription)}</p>` : ""}
          </div>
        </section>
        ${recommendationsEnabled ? "" : `<p class="[margin:28px_auto] [max-width:760px] [color:var(--muted)] [font-size:12px] [text-align:center]">Recommendations are currently disabled for this portfolio.</p>`}
        ${writerPanel}
        ${recommendationsEnabled ? renderReferenceCards(portfolio.settings.referencesPageShowDate ? visibleReferences : visibleReferences.map((reference) => ({ ...reference, createdAt: "" }))) : ""}
        ${recommendationsEnabled && !visibleReferences.length ? `<p class="[color:var(--muted)] [text-align:center] [font-size:12px]">No recommendations have been published yet.</p>` : ""}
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
