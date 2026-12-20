import type { Category, Portfolio } from "../../domain/portfolio";
import { isCategoryPubliclyVisible, slugify } from "../../shared/html";
import { renderCategoryPage, renderNotFound } from "./categories/category-page";
import { renderPortfolioAboutPage, renderPortfolioContactPage, renderPortfolioHome } from "./portfolio-home";
import { bindPublicProjects } from "./projects/project-view";
import { monochromePalette } from "../../shared/colors";
import { portfolioFontFamily } from "../../shared/typography";
import { bindPublicNav } from "./shared/public-navigation";

type PublicRoute = { slug: string; categoryPath: string[] };
let viewportResizeBound = false;

// parse a portfolio URL into its account and category path.
export function parsePublicRoute(pathname: string): PublicRoute | null {
  const segments = pathname.split("/").filter(Boolean);
  if (!segments.length || segments[0] === "edit") return null;
  return {
    slug: decodeSegment(segments[0]!),
    categoryPath: segments.slice(1).map(decodeSegment),
  };
}

// decode one URL segment without breaking malformed paths.
function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

// find a category or sub category from its URL path.
export function findPublicCategory(portfolio: Portfolio, path: string[]): Category | null {
  if (!path.length || path.length > 2) return null;
  const parent = portfolio.categories.find((category) =>
    !category.parentId
    && isCategoryPubliclyVisible(category, portfolio.categories)
    && slugify(category.name) === path[0],
  );
  if (!parent) return null;
  if (path.length === 1) return parent;
  return portfolio.categories.find((category) =>
    category.parentId === parent.id
    && isCategoryPubliclyVisible(category, portfolio.categories)
    && slugify(category.name) === path[1],
  ) ?? null;
}

// render the portfolio home or a category page.
export function renderPublicView(portfolio: Portfolio, slug: string, categoryPath: string[]): string {
  applyPublicTheme(portfolio);
  if (categoryPath.length === 1 && categoryPath[0] === "about") {
    return renderPortfolioAboutPage(portfolio, slug);
  }
  if (categoryPath.length === 1 && categoryPath[0] === "contact") {
    return portfolio.settings.showContactPage
      ? renderPortfolioContactPage(portfolio, slug)
      : renderNotFound(portfolio, slug);
  }
  const category = findPublicCategory(portfolio, categoryPath);
  if (categoryPath.length && !category) return renderNotFound(portfolio, slug);
  return category
    ? renderCategoryPage(portfolio, slug, category)
    : renderPortfolioHome(portfolio, slug);
}

export function bindPublicContact(root: HTMLElement): void {
  bindPublicNav(root);
  root.querySelectorAll<HTMLFormElement>("[data-public-contact-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = form.dataset.contactEmail;
      if (!email) return;
      const data = new FormData(form);
      const name = String(data.get("name") ?? "").trim();
      const replyTo = String(data.get("email") ?? "").trim();
      const message = String(data.get("message") ?? "").trim();
      const subject = `Portfolio contact from ${name}`;
      const body = `Name: ${name}\nEmail: ${replyTo}\n\n${message}`;
      window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  });
}

// apply appearance settings to the public page.
function applyPublicTheme(portfolio: Portfolio): void {
  const root = document.documentElement;
  const settings = portfolio.settings;
  const monochrome = settings.theme === "mono" ? monochromePalette(settings.background) : null;
  root.style.setProperty("--page-bg", settings.background);
  root.style.setProperty("--surface", monochrome?.surface ?? settings.surface);
  root.style.setProperty("--ink", monochrome?.text ?? settings.text);
  root.style.setProperty("--muted", monochrome?.muted ?? settings.muted);
  root.style.setProperty("--accent", monochrome?.accent ?? settings.accent);
  root.style.setProperty("--button-bg", monochrome?.button ?? "#302d29");
  root.style.setProperty("--button-ink", monochrome?.buttonText ?? "#ffffff");
  root.style.setProperty("--portfolio-button-background", settings.buttonBackground);
  root.style.setProperty("--portfolio-button-hover-background", settings.buttonHoverBackground);
  root.style.setProperty("--portfolio-button-text", settings.buttonTextColor);
  root.style.setProperty("--portfolio-button-hover-text", settings.buttonHoverTextColor);
  root.style.setProperty("--portfolio-button-border", settings.buttonBorderColor);
  root.style.setProperty("--portfolio-button-border-width", `${settings.buttonBorderWidth}px`);
  root.style.setProperty("--portfolio-button-padding-x", `${settings.buttonPaddingX}px`);
  root.style.setProperty("--portfolio-button-padding-y", `${settings.buttonPaddingY}px`);
  root.style.setProperty("--portfolio-button-radius", `${settings.buttonRadius}px`);
  root.style.setProperty("--portfolio-button-font-weight", settings.buttonBold ? "700" : "400");
  root.style.setProperty("--radius", `${settings.radius}px`);
  root.style.setProperty("--section-spacing", `${settings.sectionSpacing}px`);
  root.style.setProperty("--category-page-spacing", `${settings.categoryPageSpacing}px`);
  root.style.setProperty("--footer-radius", `${settings.footerRadius}px`);
  root.style.setProperty("--project-columns", String(settings.projectColumns));
  root.style.setProperty("--line-style", settings.border === "none" ? "none" : settings.border);
  root.style.setProperty("--section-container-opacity", `${settings.sectionContainerOpacity}%`);
  root.style.setProperty("--project-popup-opacity", `${settings.projectPopupOpacity}%`);
  root.classList.toggle("sections-no-containers", settings.sectionBackgroundMode === "none");
  root.style.setProperty("--page-image", settings.backgroundImage ? `url("${settings.backgroundImage}")` : "none");
  root.style.setProperty("--page-image-position", `${settings.backgroundImagePositionX}% ${settings.backgroundImagePositionY}%`);
  root.style.setProperty("--background-overlay", `${settings.backgroundOverlay}%`);
  root.style.setProperty("--background-blur", `${settings.backgroundBlur}px`);
  root.style.setProperty("--banner-height", `${settings.homepageBannerHeight}vh`);
  root.style.setProperty("--hero-space-above", `${settings.heroSpaceAbove}px`);
  root.style.setProperty("--hero-space-below", `${settings.heroSpaceBelow}px`);
  const updateViewportWidth = () => root.style.setProperty("--page-viewport-width", `${root.clientWidth}px`);
  updateViewportWidth();
  window.requestAnimationFrame(updateViewportWidth);
  if (!viewportResizeBound) {
    window.addEventListener("resize", updateViewportWidth);
    viewportResizeBound = true;
  }
  root.style.setProperty("--font-body", portfolioFontFamily(settings.bodyFont));
  root.style.setProperty("--serif", portfolioFontFamily(settings.headingFont));
  root.style.setProperty("--type-scale", String(settings.typeScale));
}

export { bindPublicProjects };
