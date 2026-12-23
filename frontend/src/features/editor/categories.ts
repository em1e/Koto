import type { Category, Portfolio, Project, ProofBlock } from "../../domain/portfolio";
import { newId } from "../../domain/portfolio";
import { emptyState, escapeHtml, projectTagsForCategory } from "../../shared/html";
import { compressImageFile, youtubeEmbedUrl } from "../../shared/media";
import { formPlaceholderClasses } from "../../shared/style-utilities";
import { renderSkillPicker } from "../../shared/skill-picker";
import * as buttonStyles from "../../shared/styles/buttons";
import * as commonStyles from "../../shared/styles/common";
import * as editorStyles from "../../shared/styles/editor";
import * as formStyles from "../../shared/styles/forms";

// show categoriss with their related projects
export function renderCategories(portfolio: Portfolio, expandedCategoryIds: ReadonlySet<string> = new Set()): string {
  const roots = portfolio.categories.filter((category) => !category.parentId);
  const categoryList = roots.length
    ? `
      <div class="category-list [display:grid] [gap:11px]">
        ${roots.map((category) => renderCategoryRow(category, portfolio, expandedCategoryIds)).join("")}
      </div>
    `
    : emptyState(
      "Make room for your ideas",
      "Categories help visitors wander through your work by topic, skill, or whatever feels right.",
      "new-category",
      "Create a category",
    );

  return `
    <section class="tab-page [width:min(1120px,_100%)] [min-height:100%] [margin:0_auto] [padding:50px_clamp(22px,_5vw,_70px)_55px] max-[780px]:[padding:36px_22px_45px] max-[520px]:[padding:29px_16px_38px]">
      <div class="${editorStyles.pageHeadingClasses}">
        <div>
          <h1>Categories</h1>
          <p>Group related projects by skill, topic, or focus area.</p>
        </div>
        <button class="${buttonStyles.primaryButtonClasses}" data-action="new-category">
          <span class="plus [color:#f1b5a2] [font-size:19px] [font-weight:400] [line-height:0]">+</span> Add a category
        </button>
      </div>
      ${categoryList}
      <div class="${editorStyles.tipCardClasses}">
        <p>
          <b>Featured projects</b><br>
          Selected projects open directly on their category page. Other projects stay in the gallery below.
        </p>
      </div>
    </section>
  `;
}

// render one top level category and its children
function renderCategoryRow(category: Category, portfolio: Portfolio, expandedCategoryIds: ReadonlySet<string>): string {
  const children = portfolio.categories.filter((item) => item.parentId === category.id);
  const relatedProjects = portfolio.projects.filter((project) =>
    project.categoryIds.includes(category.id),
  );
  const allCategoryProjects = portfolio.projects.filter((project) =>
    project.categoryIds.some((id) => id === category.id || children.some((child) => child.id === id)),
  );
  const featuredCount = (category.featuredProjectIds ?? [])
    .filter((id) => allCategoryProjects.some((project) => project.id === id)).length;
  const projectGallery = renderCategoryProjectGallery(category, relatedProjects);
  const hasChildren = children.length > 0;
  const categoryVisual = renderCategoryVisual(category);

  return `
    <div class="category-group [overflow:hidden] [border:1px_solid_var(--line)] [border-radius:11px] [background:#fff]">
      <article class="category-row [min-height:78px] [display:flex] [align-items:center] [gap:13px] [padding:12px_17px] max-[520px]:[gap:8px] max-[520px]:[padding:10px] max-[520px]:[flex-wrap:wrap]">
        ${categoryVisual}
        <div class="${editorStyles.categoryCopyClasses}">
          <h3>${escapeHtml(category.name)}</h3>
          ${category.summary ? `<p>${escapeHtml(category.summary)}</p>` : ""}
          ${renderCategoryTags(category, portfolio)}
        </div>
        <span class="category-count [padding:7px_9px] [border-radius:16px] [background:#f3f4f5] [color:#68717b] [font-size:9px] [white-space:nowrap] max-[520px]:[font-size:8px] max-[520px]:[margin-left:46px]">${renderProjectCount(relatedProjects.length, featuredCount)}</span>
        ${renderCategoryActions(category, false)}
      </article>
      ${projectGallery}
      ${hasChildren ? `
        <button class="view-subcategories [width:100%] [padding:11px_20px] [border:0] [border-top:1px_solid_#e8eaed] [background:#fbfcfd] [color:#616b75] [font-size:10px] [text-align:left] [cursor:pointer]" type="button" data-action="toggle-subcategories" data-category-id="${escapeHtml(category.id)}" aria-expanded="${expandedCategoryIds.has(category.id)}">
          ${expandedCategoryIds.has(category.id) ? "Hide" : "View"} sub-categories (${children.length})
        </button>
        <div class="subcategory-list [border-top:1px_solid_var(--line)]" ${expandedCategoryIds.has(category.id) ? "" : "hidden"}>
          ${children.map((child) => renderChildRow(child, portfolio)).join("")}
        </div>
      ` : ""}
      <button class="add-subcategory [width:100%] [padding:11px_20px] [border:0] [border-top:1px_solid_#e8eaed] [background:#fbfcfd] [color:#616b75] [font-size:10px] [text-align:left] [cursor:pointer] [&:hover]:[color:var(--accent)] [&:hover]:[background:#f2f4f6]" data-action="new-category" data-parent="${escapeHtml(category.id)}">
        + Add a new sub-category
      </button>
    </div>
  `;
}

// Render the menu for category actions!
function renderCategoryActions(category: Category, isChild: boolean): string {
  const editLabel = isChild ? "Edit sub-category" : "Edit category";
  const removeLabel = isChild ? "Remove sub-category" : "Remove category";
  return `
    <div class="category-row-actions [position:relative] [flex:0_0_auto]">
      <button type="button" class="icon-button category-menu-trigger [width:26px] [height:26px] [border:1px_solid_var(--line)] [border-radius:50%] [background:white] [color:#786e64] [cursor:pointer] [width:34px] [height:34px] [font-size:18px] [line-height:1]" data-action="toggle-category-menu" aria-expanded="false" aria-label="Actions for ${escapeHtml(category.name)}">···</button>
      <div class="${editorStyles.categoryActionsMenuClasses}" hidden>
        <button type="button" data-action="edit-category" data-id="${escapeHtml(category.id)}">${editLabel}</button>
        <button type="button" class="destructive-action [.category-actions-menu_button&]:[color:#a64e47]" data-action="delete-category" data-id="${escapeHtml(category.id)}">${removeLabel}</button>
      </div>
    </div>
  `;
}

function renderProjectCount(projectCount: number, featuredCount: number): string {
  const label = projectCount === 1 ? "project" : "projects";
  const featured = featuredCount ? ` · ${featuredCount} featured` : "";
  return `${projectCount} ${label}${featured}`;
}

// render a nested category row
function renderChildRow(category: Category, portfolio: Portfolio): string {
  const relatedProjects = portfolio.projects.filter((project) => project.categoryIds.includes(category.id));
  const featuredCount = (category.featuredProjectIds ?? [])
    .filter((id) => relatedProjects.some((project) => project.id === id)).length;

  return `
    <div class="category-child-group [border-bottom:1px_solid_var(--line)]">
    <article class="${editorStyles.categoryRowClasses}">
      ${renderCategoryVisual(category)}
      <div class="${editorStyles.categoryCopyClasses}">
        <h3>${escapeHtml(category.name)}</h3>
        ${category.summary ? `<p>${escapeHtml(category.summary)}</p>` : ""}
        ${renderCategoryTags(category, portfolio)}
      </div>
      <span class="category-count [padding:7px_9px] [border-radius:16px] [background:#f3f4f5] [color:#68717b] [font-size:9px] [white-space:nowrap] max-[520px]:[font-size:8px] max-[520px]:[margin-left:46px]">${renderProjectCount(relatedProjects.length, featuredCount)}</span>
      ${renderCategoryActions(category, true)}
    </article>
    ${renderCategoryProjectGallery(category, relatedProjects)}
    </div>
  `;
}

function renderCategoryVisual(category: Category): string {
  const image = category.banner || category.media?.find((item) => item.type === "image")?.value;
  return image
    ? `<span class="category-banner-thumb [width:68px] [height:64px] [flex:0_0_68px] [border-radius:8px] [background-position:${category.bannerPositionX}%_${category.bannerPositionY}%] [background-size:cover] max-[520px]:[width:54px] max-[520px]:[height:54px] max-[520px]:[flex-basis:54px]" style="background-image:url('${escapeHtml(image)}')"></span>`
    : `<span class="[width:68px] [height:64px] [flex:0_0_68px] [border-radius:8px] [background:#e8e4df] max-[520px]:[width:54px] max-[520px]:[height:54px] max-[520px]:[flex-basis:54px]" aria-hidden="true"></span>`;
}

function renderCategoryProjectGallery(category: Category, projects: Portfolio["projects"]): string {
  if (!projects.length) return "";
  const featuredIds = new Set(category.featuredProjectIds ?? []);
  const sortedProjects = [...projects].sort((a, b) => {
    if (featuredIds.has(a.id) !== featuredIds.has(b.id)) return featuredIds.has(a.id) ? -1 : 1;
    return (b.startDate || b.date).localeCompare(a.startDate || a.date);
  });

  return `
    <div class="category-project-gallery [display:grid] [grid-template-columns:repeat(auto-fill,_minmax(150px,_1fr))] [gap:10px] [padding:14px_18px] [border-top:1px_solid_var(--line)]">
      ${sortedProjects.map((project) => `
        <div class="category-project-choice [position:relative] [display:grid] [gap:6px] [overflow:hidden] [border:1px_solid_var(--line)] [border-radius:8px] [background:white] [cursor:pointer] [&:hover]:[border-color:#b9b1a8]" data-action="edit-project" data-id="${escapeHtml(project.id)}" tabindex="0" role="button" aria-label="Edit ${escapeHtml(project.title)}">
          <button type="button" class="[position:absolute] [top:7px] [right:7px] [z-index:1] [width:29px] [height:29px] [display:grid] [place-items:center] [padding:0] [border:1px_solid_${featuredIds.has(project.id) ? "#e5bd45" : "#ffffffaa"}] [border-radius:50%] [background:${featuredIds.has(project.id) ? "#fff0b8" : "#ffffffd9"}] [cursor:pointer]" data-action="toggle-category-featured" data-category-id="${escapeHtml(category.id)}" data-id="${escapeHtml(project.id)}" aria-pressed="${featuredIds.has(project.id)}" aria-label="${featuredIds.has(project.id) ? "Remove" : "Feature"} ${escapeHtml(project.title)} ${featuredIds.has(project.id) ? "from" : "in"} ${escapeHtml(category.name)}">
            <span class="[color:${featuredIds.has(project.id) ? "#b78300" : "#80796f"}] [font-size:19px] [line-height:1]" aria-hidden="true">${featuredIds.has(project.id) ? "★" : "☆"}</span>
          </button>
          <span class="[height:84px] [display:grid] [place-items:center] [overflow:hidden] [background:#f2f0ed]">
            ${renderProjectThumbnail(project)}
          </span>
          <b class="[overflow:hidden] [padding:0_8px_8px] [font-size:9px] [font-weight:500] [text-overflow:ellipsis] [white-space:nowrap]">${escapeHtml(project.title)}</b>
        </div>
      `).join("")}
    </div>
  `;
}

function renderProjectThumbnail(project: Project): string {
  const image = project.cover || project.proof.find((block) => block.type === "image")?.value;
  return image
    ? `<img class="[width:100%] [height:100%] [object-fit:cover]" src="${escapeHtml(image)}" alt="" />`
    : "";
}

// show tags used by projects in this category.
function renderCategoryTags(category: Category, portfolio: Portfolio): string {
  const tags = [
    ...projectTagsForCategory(category.id, portfolio.categories, portfolio.projects),
    ...(category.skillIds ?? [])
      .map((id) => portfolio.settings.skillCatalog.find((skill) => skill.id === id)?.name)
      .filter((name): name is string => Boolean(name)),
  ].filter((tag, index, all) => all.indexOf(tag) === index);
  if (!tags.length) return "";

  return `
    <div class="${editorStyles.categoryTagListClasses}" aria-label="Skills from projects">
      ${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
    </div>
  `;
}

// build the addd or edit category dialog
export function renderCategoryModal(portfolio: Portfolio, existing?: Category, parentId = ""): string {
  const options = portfolio.categories.filter((category) => !category.parentId && category.id !== existing?.id)
    .map((category) => `
      <option value="${escapeHtml(category.id)}" ${parentId === category.id || existing?.parentId === category.id ? "selected" : ""}>
        ${escapeHtml(category.name)}
      </option>
    `).join("");
  const images = (existing?.media ?? []).filter((item) => item.type === "image");
  const currentMedia = images.map((item, index) => `
  <div class="existing-media-item [position:relative] [display:grid] [gap:5px] [width:80px]">
    <img class="[width:80px] [height:64px] [border-radius:6px] [object-fit:cover]" src="${escapeHtml(item.value)}" alt="" />
    <button type="button" class="existing-media-remove [position:absolute] [top:3px] [right:3px] [width:22px] [height:22px] [border:1px_solid_#ffffffaa] [border-radius:50%] [background:#302d29cc] [color:white] [font-size:15px] [line-height:1] [cursor:pointer]" data-action="remove-existing-image" aria-label="Remove category image ${index + 1}">×</button>
  </div>
  `).join("");
  const youtubeLinks = (existing?.media ?? []).filter((item) => item.type === "youtube").map((item) => item.value).join("\n");
  const parentField = !existing && !parentId
    ? `
      <label>
        Nest under <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">optional</span>
        <select name="parentId">
          <option value="">Top-level category</option>
          ${options}
        </select>
      </label>
    `
    : `<input type="hidden" name="parentId" value="${escapeHtml(existing?.parentId ?? parentId)}" />`;
  const banner = `
    <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
      <label>
        Upload a banner
        <input name="bannerFile" type="file" accept="image/*" />
      </label>
      <input type="hidden" name="bannerStored" value="${escapeHtml(existing?.banner ?? "")}" />
      <input type="checkbox" name="removeBanner" hidden />
      <button type="button" class="image-clear ${existing?.banner ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-setting-image" data-field="banner" aria-label="Remove category banner">×</button>
    </div>
  `;
  const bannerPositionStyle = [
    existing?.banner ? `background-image:url('${escapeHtml(existing.banner)}')` : "",
    `background-position:${existing?.bannerPositionX ?? 50}% ${existing?.bannerPositionY ?? 50}%`,
  ].join(";");
  const bannerPosition = `
    <div class="${formStyles.imagePositionControlClasses}">
      <span>Banner image position</span>
      <div class="image-position-preview [width:100%] [height:118px] [grid-column:1_/_-1] [border-radius:5px] [background-color:#f0eeeb] [background-repeat:no-repeat] [background-size:cover]" data-image-position-preview style="${bannerPositionStyle}"></div>
      <label>
        Horizontal
        <output data-position-value="bannerPositionX">${existing?.bannerPositionX ?? 50}%</output>
        <input name="bannerPositionX" type="range" min="0" max="100" step="1" value="${existing?.bannerPositionX ?? 50}" />
      </label>
      <label>
        Vertical
        <output data-position-value="bannerPositionY">${existing?.bannerPositionY ?? 50}%</output>
        <input name="bannerPositionY" type="range" min="0" max="100" step="1" value="${existing?.bannerPositionY ?? 50}" />
      </label>
    </div>
  `;
  const existingImages = currentMedia
    ? `<div class="existing-media-list [display:flex] [flex-wrap:wrap] [gap:8px]">${currentMedia}</div>`
    : "";
  const saveLabel = existing ? "Save category" : "Add category";
  const skills = renderSkillPicker(portfolio.settings.skillCatalog, existing?.skillIds ?? []);

  return `
    <div class="modal-backdrop [position:fixed] [z-index:10] [inset:0] [display:grid] [place-items:center] [padding:24px] [background:#28231f88] [backdrop-filter:blur(3px)] max-[520px]:[align-items:end] max-[520px]:[padding:0]" data-action="close-modal">
      <section class="modal ${formPlaceholderClasses} ${formStyles.categoryModalClasses}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button class="modal-close [width:31px] [height:31px] [position:absolute] [top:18px] [right:18px] [border:1px_solid_#eee8e2] [border-radius:50%] [background:white] [color:#766f67] [font-size:20px] [cursor:pointer]" data-action="close-modal" aria-label="Close">×</button>
        <div class="${commonStyles.eyebrowClasses}">${existing ? "TUNE THIS LITTLE CORNER" : "MAKE A LITTLE SPACE"}</div>
        <h2 id="modal-title">${existing ? "Edit category" : `Add a ${parentId ? "sub-category" : "category"}`}</h2>
        <p class="modal-intro [margin-bottom:22px] [color:#898279] [font-size:11px]">Edit its summary, description, banner, and related media.</p>
        <form data-form="category" data-id="${escapeHtml(existing?.id ?? "")}">
          <label>
            Name
            <input name="name" value="${escapeHtml(existing?.name ?? "")}" required maxlength="60" placeholder="e.g. Illustration" />
          </label>
          <label>
            Summary
            <input name="summary" value="${escapeHtml(existing?.summary ?? "")}" maxlength="140" placeholder="A short introduction" />
          </label>
          <label>
            Description
            <textarea name="description" rows="5" placeholder="What belongs here? Add as much detail as you like.">${escapeHtml(existing?.description ?? "")}</textarea>
          </label>
          <label class="checkbox-setting">
            <input name="visible" type="checkbox" ${existing?.visible !== false ? "checked" : ""} />
            Show this category on the public portfolio
          </label>
          ${parentField}
          ${skills}
          ${banner}
          <div data-visible-when="image:banner" ${existing?.banner ? "" : "hidden"}>
            ${bannerPosition}
          </div>
          <div class="${editorStyles.categoryMediaEditorClasses}">
            <h3>Photo gallery and videos</h3>
            <p class="[margin:0] [color:var(--muted)] [font-size:10px]">Photos are shown in a gallery on this category page. Choose a gallery layout below.</p>
            <label>
              Photo gallery layout
              <select name="photoGalleryLayout">
                <option value="grid" ${existing?.photoGalleryLayout !== "masonry" && existing?.photoGalleryLayout !== "strip" ? "selected" : ""}>Grid</option>
                <option value="masonry" ${existing?.photoGalleryLayout === "masonry" ? "selected" : ""}>Masonry</option>
                <option value="strip" ${existing?.photoGalleryLayout === "strip" ? "selected" : ""}>Horizontal strip</option>
              </select>
            </label>
            ${existingImages}
            <label>
              Add images
              <input name="categoryImages" type="file" accept="image/*" multiple />
            </label>
            <label>
              YouTube links <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">one URL per line</span>
              <textarea name="youtubeLinks" rows="3" placeholder="https://youtu.be/…">${escapeHtml(youtubeLinks)}</textarea>
            </label>
          </div>
          <p class="settings-hint [margin:-4px_0_0] [color:#a59e95] [font-size:9px]">Category tags are gathered automatically from its projects.</p>
          <div class="modal-footer [display:flex] [justify-content:end] [gap:8px] [margin-top:8px] [padding-top:13px] [border-top:1px_solid_#eee9e3]">
            <button type="button" class="${buttonStyles.quietButtonClasses}" data-action="close-modal">Cancel</button>
            <button type="submit" class="${buttonStyles.primaryButtonClasses}">${saveLabel} <span>→</span></button>
          </div>
        </form>
      </section>
    </div>
  `;
}

// read category details from its edit form.
export function collectCategory(form: HTMLFormElement, existing?: Category): Category {
  const data = new FormData(form);
  const media: ProofBlock[] = [
    ...[...form.querySelectorAll<HTMLImageElement>(".existing-media-item img")].map((image) => ({
      type: "image" as const,
      value: image.getAttribute("src") ?? "",
    })).filter((item) => item.value),
  ];
  const youtubeLinks = String(data.get("youtubeLinks") || "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
  media.push(...youtubeLinks.map((value) => ({ type: "youtube" as const, value })));
  const category: Category = {
    id: existing?.id ?? newId(),
    name: String(data.get("name") || "").trim(),
    summary: String(data.get("summary") || "").trim(),
    description: String(data.get("description") || "").trim(),
    parentId: String(data.get("parentId") || ""),
    visible: data.get("visible") === "on",
    featuredProjectIds: existing?.featuredProjectIds ?? [],
    skillIds: data.getAll("skillIds").map(String),
    banner: data.get("removeBanner") === "on" ? "" : String(data.get("bannerStored") || existing?.banner || ""),
    bannerPositionX: Number(data.get("bannerPositionX") ?? existing?.bannerPositionX ?? 50),
    bannerPositionY: Number(data.get("bannerPositionY") ?? existing?.bannerPositionY ?? 50),
    media,
    photoGalleryLayout: String(data.get("photoGalleryLayout") || existing?.photoGalleryLayout || "grid") as Category["photoGalleryLayout"],
  };
  return category;
}

// return the image files selected for this category.
export function getCategoryImageFiles(form: HTMLFormElement): { banner: File | null; images: File[] } {
  const banner = form.querySelector<HTMLInputElement>('[name="bannerFile"]')?.files?.[0] ?? null;
  const images = [...(form.querySelector<HTMLInputElement>('[name="categoryImages"]')?.files ?? [])];
  return { banner, images };
}

// compress and save the categorys selected images.
export async function processCategoryImageUploads(form: HTMLFormElement, category: Category): Promise<void> {
  const { banner, images } = getCategoryImageFiles(form);
  if (banner) category.banner = await compressImageFile(banner);
  for (const file of images) category.media?.push({ type: "image", value: await compressImageFile(file) });
  const invalidLink = (category.media ?? []).find((item) => item.type === "youtube" && !youtubeEmbedUrl(item.value));
  if (invalidLink) throw new Error(`This YouTube link is not recognized: ${invalidLink.value}`);
}
