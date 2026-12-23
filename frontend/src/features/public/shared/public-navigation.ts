import type { Category, Portfolio } from "../../../domain/portfolio";
import { categoryPath, escapeHtml, isCategoryPubliclyVisible, projectTagsForCategory } from "../../../shared/html";
import * as commonStyles from "../../../shared/styles/common";
import * as publicStyles from "../../../shared/styles/public";
import { hasAboutPage } from "./about-page";

export function bindPublicNav(root: HTMLElement): void {
  root.querySelectorAll<HTMLButtonElement>(".public-nav-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const header = toggle.closest<HTMLElement>(".public-header");
      if (!header) return;
      const open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });
  });
}

// render the portfolio navigation and its links.
export function renderPublicNav(portfolio: Portfolio, slug: string): string {
  const roots = portfolio.categories.filter((category) =>
    !category.parentId && isCategoryPubliclyVisible(category, portfolio.categories),
  );
  const settings = portfolio.settings;
  const navHoverColor = /^#[\da-f]{6}$/i.test(settings.navHoverColor) ? settings.navHoverColor : "#f0ece7";
  const navHoverTextColor = /^#[\da-f]{6}$/i.test(settings.navHoverTextColor) ? settings.navHoverTextColor : "#292722";
  const navLinkTextColor = /^#[\da-f]{6}$/i.test(settings.navLinkTextColor) ? settings.navLinkTextColor : "var(--ink)";
  const navLinkBackground = settings.navLinkBackground === "transparent" || /^#[\da-f]{6}$/i.test(settings.navLinkBackground)
    ? settings.navLinkBackground
    : "transparent";
  const navAlignment = settings.navAlignment === "left" ? "flex-start" : settings.navAlignment === "right" ? "flex-end" : "center";
  const navFontFamily = settings.navFont === "serif"
    ? "var(--serif)"
    : settings.navFont === "mono"
      ? "ui-monospace, SFMono-Regular, Menlo, monospace"
      : "var(--font-body)";
  const children = settings.showSubcategoriesInNav
    ? portfolio.categories.filter((category) =>
      category.parentId && isCategoryPubliclyVisible(category, portfolio.categories),
    )
    : [];
  const aboutPageAvailable = hasAboutPage(settings);
  const aboutLink = settings.navShowAbout && (aboutPageAvailable || settings.showAbout || settings.showSkills
    || (settings.showLanguagesInAbout && settings.languages.length > 0)
  )
    ? `<a href="/${encodeURIComponent(slug)}${aboutPageAvailable ? "/about" : "#about"}">About</a>`
    : "";
  const contactPageLink = settings.showContactPage
    ? `<a href="/${encodeURIComponent(slug)}/contact">Contact</a>`
    : "";
  const referencesLink = settings.showRecommendations
    ? `<a href="/${encodeURIComponent(slug)}/references">Recommendations</a>`
    : "";
  const contactHref = settings.contactEmail
    ? `mailto:${escapeHtml(settings.contactEmail)}`
    : settings.contactPhone
      ? `tel:${escapeHtml(settings.contactPhone.replace(/[^\d+]/g, ""))}`
      : "";
  const contactLink = settings.showContact && contactHref
    ? `
      <a class="${publicStyles.contactLinkClasses}" href="${contactHref}">
        ${settings.contactEmail ? "Say hello" : "Call"} <span>↗</span>
      </a>
    `
    : "";
  const homeUrl = `/${encodeURIComponent(slug)}`;
  const categoryLinks = settings.navShowCategories ? roots.map((category) => `
    <a href="${homeUrl}/${categoryPath(category.id, portfolio.categories)}">
      ${escapeHtml(category.name)}
    </a>
  `).join("") : "";
  const childLinks = settings.navShowCategories ? children.map((category) => `
    <a class="nav-subcategory [opacity:.8]" href="${homeUrl}/${categoryPath(category.id, portfolio.categories)}">
      ${escapeHtml(category.name)}
    </a>
  `).join("") : "";
  const hasNavigationItems = Boolean(settings.navShowHome || aboutLink || contactPageLink || referencesLink || categoryLinks || childLinks || contactLink);

  return `
    <header class="${publicStyles.publicHeaderClasses} nav-brand-${settings.navBrandAlignment} ${settings.navHoverBackground ? "nav-hover-background" : ""}" style="--nav-hover-bg:${navHoverColor};--nav-hover-text:${navHoverTextColor};--nav-link-bg:${navLinkBackground};--nav-link-text:${navLinkTextColor};--nav-link-alignment:${navAlignment};--nav-brand-alignment:${settings.navBrandAlignment};--nav-font-family:${navFontFamily};--nav-font-size:${settings.navFontSize}px;--nav-gap:${settings.navGap}px;--nav-link-padding-x:${settings.navLinkPaddingX}px;--nav-link-padding-y:${settings.navLinkPaddingY}px;--nav-radius:${settings.navLinkRadius}px">
      <a class="${publicStyles.publicBrandClasses}" href="${homeUrl}">${escapeHtml(settings.title)}</a>
      ${hasNavigationItems ? `<button type="button" class="public-nav-toggle" aria-expanded="false" aria-label="Open navigation menu"><span></span><span></span><span></span></button>` : ""}
      <nav id="portfolio-navigation" aria-label="Portfolio navigation">
        ${settings.navShowHome ? `<a href="${homeUrl}">Home</a>` : ""}
        ${aboutLink}
        ${contactPageLink}
        ${referencesLink}
        ${categoryLinks}
        ${childLinks}
      </nav>
      ${contactLink ? `<div class="public-nav-contact">${contactLink}</div>` : ""}
    </header>
  `;
}

// render a category link with its project count.
export function renderCategoryLink(category: Category, portfolio: Portfolio, slug: string): string {
  const children = portfolio.categories.filter((item) =>
    item.parentId === category.id && isCategoryPubliclyVisible(item, portfolio.categories),
  );
  const categoryProjects = portfolio.projects.filter((project) =>
    project.categoryIds.includes(category.id)
    || children.some((child) => project.categoryIds.includes(child.id)),
  );
  const path = categoryPath(category.id, portfolio.categories);
  const parent = portfolio.categories.find((item) => item.id === category.parentId);
  const count = portfolio.settings.showCategoryCounts
    ? `<small>${categoryProjects.length} ${categoryProjects.length === 1 ? "project" : "projects"}</small>`
    : "";
  const image = category.banner || category.media?.find((item) => item.type === "image")?.value || "";
  const summary = portfolio.settings.showHomeCategorySummary && category.summary
    ? `<p class="[margin:7px_0_0] [color:var(--muted)] [font-size:10px] [line-height:1.55]">${escapeHtml(category.summary)}</p>`
    : "";
  const tags = portfolio.settings.showHomeCategoryTags
    ? projectTagsForCategory(category.id, portfolio.categories, portfolio.projects).slice(0, 4)
      .map((tag) => `<span class="${commonStyles.tagClasses}">${escapeHtml(tag)}</span>`).join("")
    : "";
  const tagList = tags ? `<span class="[display:flex] [flex-wrap:wrap] [gap:5px] [margin-top:9px]">${tags}</span>` : "";
  const display = portfolio.settings.homeCategoryDisplay;
  const showImage = portfolio.settings.showCategoryBanners;
  const contentClasses = "home-category-copy [display:grid] [align-content:center] [gap:5px] [padding:clamp(14px,_2.5vw,_30px)]";
  const layoutClasses = "[display:grid] [grid-template-columns:minmax(0,_var(--home-category-image-width,_34%))_minmax(0,_1fr)] [align-items:stretch] [gap:clamp(12px,_2.5vw,_28px)] [padding:9px]";
  const cardClasses = `home-category-card home-category-${display} ${portfolio.settings.homeCategoryBackground ? "home-category-has-background" : "home-category-no-background"} ${layoutClasses} [width:100%] [min-height:var(--home-category-card-height,_180px)] [border:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)] [border-radius:var(--radius)] [background:color-mix(in_srgb,_var(--surface)_80%,_transparent)] [color:var(--ink)] [text-decoration:none] [transition:transform_.15s_ease] [&:hover]:[transform:translateY(-2px)] [&_b]:[font-size:16px] [&_small]:[margin-top:5px]`;
  const imageMarkup = showImage && image
    ? `<span class="home-category-banner home-category-side-image" style="background-image:url('${escapeHtml(image)}');background-position:${category.bannerPositionX}% ${category.bannerPositionY}%"></span>`
    : "";

  return `
    <a class="public-category-link ${parent ? "subcategory-link" : ""} ${cardClasses}" href="/${encodeURIComponent(slug)}/${path}">
      ${imageMarkup}
      <div class="${contentClasses}">
        <b>${escapeHtml(category.name)}</b>
        ${count}
        ${summary}
        ${tagList}
      </div>
    </a>
  `;
}
