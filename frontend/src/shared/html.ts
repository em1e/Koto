import * as buttonStyles from "./styles/buttons";
import * as commonStyles from "./styles/common";
// escape text before placing it in HTML
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]!));
}

// render the standard empty list prompt
export function emptyState(title: string, text: string, action: string, button: string): string {
  return `
    <div class="${commonStyles.emptyStateClasses}">
      <div class="${commonStyles.emptyArtClasses}">
        <i></i>
        <i></i>
        <i></i>
      </div>
      <h2>${title}</h2>
      <p>${text}</p>
      <button class="${buttonStyles.outlineButtonClasses}" data-action="${action}">${button} <span>→</span></button>
    </div>
  `;
}

// turn a name into a URL friendly slug
export function slugify(value: string): string {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// build a category URL from its parent and name
export function categoryPath(categoryId: string, categories: { id: string; parentId: string; name: string }[]): string {
  const category = categories.find((item) => item.id === categoryId);
  if (!category) return "";
  const parent = categories.find((item) => item.id === category.parentId);
  return parent ? `${slugify(parent.name)}/${slugify(category.name)}` : slugify(category.name);
}

export function isCategoryPubliclyVisible(
  category: { id: string; parentId: string; visible?: boolean },
  categories: { id: string; parentId: string; visible?: boolean }[],
): boolean {
  if (category.visible === false) return false;
  if (!category.parentId) return true;
  const parent = categories.find((item) => item.id === category.parentId);
  return Boolean(parent && parent.visible !== false && (!parent.parentId || isCategoryPubliclyVisible(parent, categories)));
}

// gather unique project tags used by a category
export function projectTagsForCategory(
  categoryId: string,
  categories: { id: string; parentId: string }[],
  projects: { categoryIds: string[]; tags: string[] }[],
): string[] {
  const category = categories.find((item) => item.id === categoryId);
  const scope = new Set([categoryId]);
  if (!category?.parentId) {
    categories
      .filter((item) => item.parentId === categoryId)
      .forEach((item) => scope.add(item.id));
  }
  return [
    ...new Set(
      projects
        .filter((project) => project.categoryIds.some((id) => scope.has(id)))
        .flatMap((project) => project.tags)
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b));
}
