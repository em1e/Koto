import type { Category, Portfolio } from "../../../domain/portfolio";
import { categoryPath, escapeHtml, isCategoryPubliclyVisible, projectTagsForCategory } from "../../../shared/html";
import { cardHoverEffectClass, headingAlignmentClass, navigationLayoutClasses, navigationVariantClass, sectionHeadingAlignment } from "../../../shared/style-utilities";
import { youtubeEmbedUrl } from "../../../shared/media";
import { renderFeaturedProject, renderGalleryCard } from "../projects/project-view";
import { renderPublicNav } from "../shared/public-navigation";
import { renderPublicPageHeader } from "../shared/page-header";
import { renderCertificationsSection, renderPortfolioFooter } from "../portfolio-home";
import * as buttonStyles from "../../../shared/styles/buttons";
import * as commonStyles from "../../../shared/styles/common";
import * as publicStyles from "../../../shared/styles/public";

// build a category page with featured work and the project gallery.
export function renderCategoryPage(portfolio: Portfolio, slug: string, category: Category): string {
  const children = portfolio.categories.filter((item) =>
    item.parentId === category.id && isCategoryPubliclyVisible(item, portfolio.categories),
  );
  const relatedCategoryIds = new Set([category.id, ...children.map((child) => child.id)]);
  const related = portfolio.projects.filter((project) =>
    project.categoryIds.some((id) => relatedCategoryIds.has(id)),
  ).sort((a, b) => (b.startDate || b.date).localeCompare(a.startDate || a.date));
  const categoryImages = [
    ...(category.media ?? []),
    ...(portfolio.settings.includeProjectEvidenceInCategoryImages
      ? related.flatMap((project) => project.proof.filter((block) => block.type === "image"))
      : []),
    ...(portfolio.settings.includeExperienceEvidenceInCategoryImages
      ? portfolio.settings.experience
        .filter((item) => item.categoryIds.some((id) => relatedCategoryIds.has(id)))
        .flatMap((item) => item.evidenceImages.map((value) => ({ type: "image" as const, value })))
      : []),
  ].filter((item, index, all) =>
    item.type !== "image" || all.findIndex((other) => other.type === "image" && other.value === item.value) === index,
  );
  const selected = new Set(category.featuredProjectIds ?? []);
  const featured = related.filter((project) => selected.has(project.id));
  const gallery = related.filter((project) => !selected.has(project.id));
  const relatedCertifications = renderCertificationsSection(portfolio, relatedCategoryIds);
  const categoryReferences = portfolio.settings.showRecommendations
    ? (portfolio.references ?? []).filter((reference) => reference.categoryIds.includes(category.id))
    : [];
  const references = categoryReferences.length
    ? `<section class="portfolio-references ${publicStyles.experiencePublicClasses}" aria-label="Recommendations">
        <div class="${publicStyles.publicSectionHeadingClasses}"><div><h2>Recommendations</h2></div></div>
        <div class="portfolio-reference-grid [display:grid] [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_260px),_1fr))] [gap:14px]">
          ${categoryReferences.map((reference) => `<article class="portfolio-reference-card [display:grid] [align-content:start] [gap:12px] [padding:20px] [border:1px_solid_var(--line)] [border-radius:var(--radius)] [background:var(--surface)]">
            <header class="[display:flex] [align-items:center] [gap:10px]">${reference.authorPicture ? `<img src="${escapeHtml(reference.authorPicture)}" alt="" class="[width:38px] [height:38px] [border-radius:50%] [object-fit:cover]" loading="lazy" />` : ""}<b>${escapeHtml(reference.authorName)}</b></header>
            <blockquote class="[margin:0] [white-space:pre-line] [color:var(--muted)] [font-size:12px] [line-height:1.75]">“${escapeHtml(reference.content)}”</blockquote>
          </article>`).join("")}
        </div>
      </section>`
    : "";

  const tags = [
    ...projectTagsForCategory(category.id, portfolio.categories, portfolio.projects),
    ...(category.skillIds ?? [])
      .map((id) => portfolio.settings.skillCatalog.find((skill) => skill.id === id)?.name)
      .filter((name): name is string => Boolean(name)),
  ].filter((tag, index, all) => all.indexOf(tag) === index);
  const bannerImage = category.banner || category.media?.find((item) => item.type === "image")?.value;
  const parentCategory = category.parentId
    ? portfolio.categories.find((item) => item.id === category.parentId)
    : undefined;
  const backHref = parentCategory
    ? `/${encodeURIComponent(slug)}/${categoryPath(parentCategory.id, portfolio.categories)}`
    : `/${encodeURIComponent(slug)}`;
  const banner = portfolio.settings.showCategoryBanners && bannerImage
    ? `
      <div class="${publicStyles.categoryBannerClasses}" style="background-image:url('${escapeHtml(bannerImage)}');background-position:${category.bannerPositionX}% ${category.bannerPositionY}%"></div>
    `
    : "";
  const photoGalleryLayout = category.photoGalleryLayout === "masonry" || category.photoGalleryLayout === "strip"
    ? category.photoGalleryLayout
    : "grid";
  const tagList = portfolio.settings.showCategoryTags && tags.length
    ? `
      <div class="${publicStyles.categoryTagPanelClasses}">
        ${portfolio.settings.categoryTagsHeading.trim() ? `<span class="category-tags-heading ${headingAlignmentClass(sectionHeadingAlignment(portfolio.settings, portfolio.settings.categoryTagsHeadingAlignment))} ${commonStyles.eyebrowClasses}">${escapeHtml(portfolio.settings.categoryTagsHeading)}</span>` : ""}
        ${tags.map((tag) => `<span class="${commonStyles.tagClasses}">${escapeHtml(tag)}</span>`).join("")}
      </div>
    `
    : "";
  const photoGallery = categoryImages.some((item) => item.type === "image")
    ? `
      <section class="category-photo-gallery category-photo-gallery-${photoGalleryLayout}">
        <div class="${publicStyles.publicSectionHeadingClasses}">
          <div><h2>Photo gallery</h2></div>
        </div>
        <div class="category-photo-gallery-items">
          ${categoryImages.filter((item) => item.type === "image").map((item) => `
            <figure><img src="${escapeHtml(item.value)}" alt="${escapeHtml(category.name)}" loading="lazy" /></figure>
          `).join("")}
        </div>
      </section>
    `
    : "";
  const videoMedia = categoryImages.filter((item) => item.type === "youtube");
  const media = videoMedia.length
    ? `
      <section class="${publicStyles.categoryMediaPanelClasses}">
        ${videoMedia.map((item) => `
            <div class="category-media-item">
              <iframe class="youtube-embed category-youtube" src="${youtubeEmbedUrl(item.value) ?? ""}" title="${escapeHtml(category.name)} video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
          `).join("")}
      </section>
    `
    : "";
  const childLinks = children.length
    ? `
      <nav class="${publicStyles.subcategoryNavigationPanelClasses} subcategory-navigation-layout-${portfolio.settings.categorySubcategoryLayout}" aria-label="Sub-categories">
        ${children.map((child) => `
          <a href="/${encodeURIComponent(slug)}/${categoryPath(child.id, portfolio.categories)}">
            ${portfolio.settings.categorySubcategoryLayout === "cards" && portfolio.settings.showCategoryBanners && (child.banner || child.media?.find((item) => item.type === "image")?.value)
              ? `<img src="${escapeHtml(child.banner || child.media?.find((item) => item.type === "image")?.value || "")}" alt="" loading="lazy" />`
              : ""}
            <span>${escapeHtml(child.name)}</span>
            ${portfolio.settings.categorySubcategoryLayout === "cards" && child.summary ? `<small>${escapeHtml(child.summary)}</small>` : ""}
          </a>
        `).join("")}
      </nav>
    `
    : "";
  const featuredWork = featured.length
    ? `
      <section class="featured-work [padding-top:var(--category-page-spacing,_43px)]">
        ${portfolio.settings.featuredWorkHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(portfolio.settings, portfolio.settings.featuredWorkHeadingAlignment))}">
          <div>
            <h2>${escapeHtml(portfolio.settings.featuredWorkHeading)}</h2>
          </div>
        </div>` : ""}
        <div class="featured-projects [display:grid] [gap:18px]">
          ${featured.map((project, index) => renderFeaturedProject(
            project,
            index,
            portfolio.settings.showProjectDates && portfolio.settings.showCategoryFeaturedDates,
            portfolio.settings.showProjectTags && portfolio.settings.showCategoryFeaturedTags,
            portfolio.settings.projectDateFormat,
            {
              cover: portfolio.settings.showCategoryFeaturedCover,
              description: portfolio.settings.showCategoryFeaturedDescription,
              story: portfolio.settings.showCategoryFeaturedStory,
              linkSettings: portfolio.settings,
              layout: portfolio.settings.featuredProjectLayout,
              alignment: portfolio.settings.featuredProjectTextAlignment,
            },
            (project.skillIds ?? []).map((id) => portfolio.settings.skillCatalog.find((skill) => skill.id === id)?.name).filter((name): name is string => Boolean(name)),
          )).join("")}
        </div>
      </section>
    `
    : "";
  const projectGallery = gallery.length
    ? `
      <div class="public-gallery ${portfolio.settings.showProjectHover ? "projects-hover-preview" : ""} ${publicStyles.publicGalleryClasses}">
        ${gallery.map((project, index) => renderGalleryCard(project, portfolio, index)).join("")}
      </div>
    `
    : `
      <div class="${publicStyles.publicEmptyClasses}">
        <h3>${featured.length ? "That’s the whole collection." : "No projects yet"}</h3>
      </div>
    `;

  return `
    <div class="public-site ${portfolio.settings.flexibleLayout ? "flexible-layout" : ""} section-background-${portfolio.settings.sectionBackgroundMode} ${cardHoverEffectClass(portfolio.settings.cardHoverEffect)} ${navigationVariantClass(portfolio.settings.nav)} ${navigationLayoutClasses(portfolio.settings.nav)} ${publicStyles.publicSiteClasses}" style="--content-width:${portfolio.settings.contentWidth}px">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainClasses}">
        ${banner}
        ${renderPublicPageHeader({
          backHref,
          backText: parentCategory ? "Back to category" : "Back to portfolio",
          title: category.name,
          summary: category.summary,
          description: category.description || `A collection of ${category.name.toLowerCase()} projects.`,
          alignment: portfolio.settings.categoryPageHeadingAlignment,
        })}
        ${tagList}
        ${photoGallery}
        ${media}
        ${childLinks}
        ${references}
        ${relatedCertifications}
        ${featuredWork}
        <section class="category-gallery [padding-top:var(--category-page-spacing,_43px)] [padding-bottom:34px]">
          ${portfolio.settings.categoryGalleryHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(portfolio.settings, portfolio.settings.categoryGalleryHeadingAlignment))}">
            <div>
              <h2>${escapeHtml(portfolio.settings.categoryGalleryHeading)}</h2>
            </div>
          </div>` : ""}
          ${projectGallery}
        </section>
        ${renderPortfolioFooter(portfolio, slug)}
      </main>
      <div id="public-modal"></div>
    </div>
  `;
}

// show a "not found" page within the portfolio's theme
export function renderNotFound(portfolio: Portfolio, slug: string): string {
  return `
    <div class="public-site ${portfolio.settings.flexibleLayout ? "flexible-layout" : ""} ${cardHoverEffectClass(portfolio.settings.cardHoverEffect)} ${navigationVariantClass(portfolio.settings.nav)} ${navigationLayoutClasses(portfolio.settings.nav)} ${publicStyles.publicSiteClasses}" style="--content-width:${portfolio.settings.contentWidth}px">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainCategoryPageClasses}">
        <h1>Category not found</h1>
        <p>That category may have moved or been renamed.</p>
        <a class="${buttonStyles.outlineButtonClasses}" href="/${encodeURIComponent(slug)}">
          Back to the portfolio <span>→</span>
        </a>
      </main>
    </div>
  `;
}
