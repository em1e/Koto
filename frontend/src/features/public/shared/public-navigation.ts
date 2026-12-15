import type { Category, Portfolio } from "../../../domain/portfolio";
import { categoryPath, escapeHtml, isCategoryPubliclyVisible, projectTagsForCategory } from "../../../shared/html";
import * as commonStyles from "../../../shared/styles/common";
import * as publicStyles from "../../../shared/styles/public";
import { hasAboutPage } from "./about-page";

// render the portfolio navigation and its links.
export function renderPublicNav(portfolio: Portfolio, slug: string): string {
  const roots = portfolio.categories.filter((category) =>
    !category.parentId && isCategoryPubliclyVisible(category, portfolio.categories),
  );
  const settings = portfolio.settings;
  const navHoverColor = /^#[\da-f]{6}$/i.test(settings.navHoverColor) ? settings.navHoverColor : "#f0ece7";
  const children = settings.showSubcategoriesInNav
    ? portfolio.categories.filter((category) =>
      category.parentId && isCategoryPubliclyVisible(category, portfolio.categories),
    )
    : [];
  const aboutPageAvailable = hasAboutPage(settings);
  const aboutLink = aboutPageAvailable || settings.showAbout || settings.showSkills
    ? `<a href="/${encodeURIComponent(slug)}${aboutPageAvailable ? "/about" : "#about"}">About</a>`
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
  const categoryLinks = roots.map((category) => `
    <a href="${homeUrl}/${categoryPath(category.id, portfolio.categories)}">
      ${escapeHtml(category.name)}
    </a>
  `).join("");
  const childLinks = children.map((category) => `
    <a class="nav-subcategory [opacity:.8]" href="${homeUrl}/${categoryPath(category.id, portfolio.categories)}">
      ${escapeHtml(category.name)}
    </a>
  `).join("");

  return `
    <header class="${publicStyles.publicHeaderClasses} ${settings.navHoverBackground ? "nav-hover-background" : ""}" style="--nav-hover-bg:${navHoverColor}">
      <a class="${publicStyles.publicBrandClasses}" href="${homeUrl}">${escapeHtml(settings.title)}</a>
      <nav aria-label="Portfolio navigation">
        <a href="${homeUrl}">Home</a>
        ${aboutLink}
        ${categoryLinks}
        ${childLinks}
      </nav>
      ${contactLink}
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
