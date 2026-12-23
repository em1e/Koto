import type { Portfolio, Project, ProofBlock } from "../../domain/portfolio";
import { newId } from "../../domain/portfolio";
import { emptyState, escapeHtml } from "../../shared/html";
import { compressImageFile, spotifyEmbedUrl, youtubeEmbedUrl, youtubePlaylistEmbedUrl } from "../../shared/media";
import { projectDateLabel } from "../../shared/project-date";
import { renderSkillPicker } from "../../shared/skill-picker";
import { coverToneClasses, formPlaceholderClasses } from "../../shared/style-utilities";
import * as buttonStyles from "../../shared/styles/buttons";
import * as commonStyles from "../../shared/styles/common";
import * as editorStyles from "../../shared/styles/editor";
import * as formStyles from "../../shared/styles/forms";

// show searchable project cards
export function renderProjects(portfolio: Portfolio, query: string): string {
  const featuredIds = new Set(portfolio.settings.homeFeaturedProjectIds);
  const projects = portfolio.projects.filter((project) => {
    const text = `${project.title} ${project.description} ${project.tags.join(" ")}`.toLowerCase();
    return text.includes(query.toLowerCase());
  }).sort((a, b) => {
    if (featuredIds.has(a.id) !== featuredIds.has(b.id)) return featuredIds.has(a.id) ? -1 : 1;
    return (b.startDate || b.date).localeCompare(a.startDate || a.date);
  });
  const projectContent = projects.length
    ? `
      <div class="project-grid [display:grid] [grid-template-columns:repeat(3,_minmax(0,_1fr))] [gap:20px] max-[780px]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] max-[520px]:[grid-template-columns:1fr] max-[520px]:[gap:13px]">
        ${projects.map((project, index) => renderProjectCard(project, portfolio, index)).join("")}
      </div>
    `
    : emptyState(
      query ? "Nothing by that name" : "A good place to begin",
      query
        ? "Try another search, or clear the search box."
        : "Add your first project, or try a starter kit to see how everything fits together.",
      "new-project",
      query ? "Add a project" : "Create a project",
    );

  return `
    <section class="tab-page [width:min(1120px,_100%)] [min-height:100%] [margin:0_auto] [padding:50px_clamp(22px,_5vw,_70px)_55px] max-[780px]:[padding:36px_22px_45px] max-[520px]:[padding:29px_16px_38px]">
      <div class="${editorStyles.pageHeadingClasses}">
        <div>
          <h1>Projects</span></h1>
          <p>Add projects and organize them into categories.</p>
        </div>
        <button class="${buttonStyles.primaryButtonClasses}" data-action="new-project">
          <span class="plus [color:#f1b5a2] [font-size:19px] [font-weight:400] [line-height:0]">+</span> Add a project
        </button>
      </div>
      <div class="toolbar [display:flex] [align-items:center] [gap:18px] [margin-bottom:20px] max-[520px]:[gap:10px]">
        <label class="${editorStyles.searchWrapClasses}">
          <span aria-hidden="true">⌕</span>
          <input class="placeholder:text-[#aaa49d]" id="project-search" type="search" value="${escapeHtml(query)}" placeholder="Find a project..." aria-label="Search projects" />
        </label>
        <span class="view-label [margin-left:auto] [color:#9c968d] [font-size:11px]">${projects.length} ${projects.length === 1 ? "project" : "projects"}</span>
      </div>
      ${projectContent}
    </section>
  `;
}

// render a project card and its category links.
export function renderProjectCard(project: Project, portfolio: Portfolio, index: number): string {
  const names = project.categoryIds.map((catId) => {
    const category = portfolio.categories.find((item) => item.id === catId);
    if (!category) return null;
    const parent = portfolio.categories.find((item) => item.id === category.parentId);
    return parent ? `${parent.name} / ${category.name}` : category.name;
  }).filter(Boolean);
  const projectImage = project.cover || project.proof.find((block) => block.type === "image")?.value;
  const coverStyle = projectImage
    ? `style="background-image:url('${escapeHtml(projectImage)}');background-position:${project.coverPositionX}% ${project.coverPositionY}%"`
    : "";
  const categoryPaths = names.length
    ? `
      <div class="${editorStyles.projectCategoryPathsClasses}">
        ${names.map((name) => `<span>${escapeHtml(name!)}</span>`).join("")}
      </div>
    `
    : "";
  const description = project.description
    ? `<p>${escapeHtml(project.description)}</p>`
    : "";
  const dateLabel = projectDateLabel(project, portfolio.settings.projectDateFormat);
  const featured = portfolio.settings.homeFeaturedProjectIds.includes(project.id);
  const tags = project.tags.length
    ? `
      <div class="tag-row [display:flex] [flex-wrap:wrap] [gap:5px] [margin-bottom:13px] [.public-gallery-copy_&]:[margin:0] [.featured-copy_&]:[justify-content:center] [.featured-copy_&]:[margin:13px_0_17px]">
        ${project.tags.slice(0, 3).map((tag) => `<span class="${commonStyles.tagClasses}">${escapeHtml(tag)}</span>`).join("")}
      </div>
    `
    : "";

  return `
    <article class="${editorStyles.projectCardClasses}" data-action="edit-project" data-id="${escapeHtml(project.id)}" tabindex="0" role="button" aria-label="Edit ${escapeHtml(project.title)}">
      <div class="project-cover ${coverToneClasses(index)} ${editorStyles.projectCoverClasses}" ${coverStyle}>
        <button type="button" class="project-featured-star [position:absolute] [top:10px] [left:10px] [z-index:2] [width:29px] [height:29px] [display:grid] [place-items:center] [border:1px_solid_${featured ? "#e5bd45" : "#ffffffaa"}] [border-radius:50%] [background:${featured ? "#fff0b8" : "#ffffffd9"}] [color:${featured ? "#b78300" : "#80796f"}] [font-size:17px] [line-height:1] [cursor:pointer]" data-action="toggle-home-featured" data-id="${escapeHtml(project.id)}" aria-pressed="${featured}" aria-label="${featured ? "Remove from" : "Feature on"} homepage">${featured ? "★" : "☆"}</button>
        <button type="button" class="card-menu [width:29px] [height:29px] [position:absolute] [top:11px] [right:11px] [border:0] [border-radius:50%] [background:#ffffffc9] [color:#534a42] [font-size:17px] [line-height:10px] [cursor:pointer]" data-action="toggle-project-menu" aria-expanded="false" aria-label="Project actions">···</button>
        <div class="${editorStyles.projectActionsMenuClasses}" hidden>
          <button type="button" data-action="edit-project" data-id="${escapeHtml(project.id)}">Edit</button>
          <button type="button" data-action="duplicate-project" data-id="${escapeHtml(project.id)}">Duplicate</button>
          <button type="button" data-action="delete-project" data-id="${escapeHtml(project.id)}">Delete</button>
        </div>
      </div>
      <div class="project-card-body [padding:16px_16px_13px] [&_>_p]:[min-height:36px] [&_>_p]:[margin-bottom:11px] [&_>_p]:[color:#817c74] [&_>_p]:[font-size:11px] [&_>_p]:[line-height:1.6] max-[520px]:[padding:15px] max-[520px]:[&_>_p]:[min-height:auto]">
        <div class="${commonStyles.projectMetaClasses}">
          ${names.length ? "FILED IN" : "UNCATEGORIZED"}
          ${dateLabel ? `<span> · ${escapeHtml(dateLabel)}</span>` : ""}
        </div>
        ${categoryPaths}
        <h3>${escapeHtml(project.title)}</h3>
        ${description}
        ${tags}
      </div>
    </article>
  `;
}

// build the add or edit project dialog.
export function renderProjectModal(portfolio: Portfolio, existing?: Project): string {
  const project = existing ?? {
    id: newId(),
    title: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    categoryIds: [],
    tags: [],
    cover: "",
    coverPositionX: 50,
    coverPositionY: 50,
    popupCoverHeight: undefined,
    popupLinkButtonPosition: "story" as const,
    proof: [],
  };
  const skillPicker = renderSkillPicker(portfolio.settings.skillCatalog, project.skillIds ?? []);
  const categoryOptions = portfolio.categories
    .filter((category) => !category.parentId)
    .map((category) => {
      const children = portfolio.categories.filter((item) => item.parentId === category.id);
      return `
        <div class="project-category-group [display:grid] [gap:6px] [padding:10px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff]">
          <label class="checkbox-setting [font-weight:600]">
            <input type="checkbox" name="categoryIds" value="${escapeHtml(category.id)}" ${project.categoryIds.includes(category.id) ? "checked" : ""} />
            ${escapeHtml(category.name)}
          </label>
          ${children.map((child) => `
            <label class="checkbox-setting [margin-left:20px] [font-size:10px]">
              <input type="checkbox" name="categoryIds" value="${escapeHtml(child.id)}" ${project.categoryIds.includes(child.id) ? "checked" : ""} />
              ${escapeHtml(child.name)}
            </label>
          `).join("")}
        </div>
      `;
    }).join("");
  const templateOptions = portfolio.projectTemplates.map((template) => `
    <option value="${escapeHtml(template.id)}">${escapeHtml(template.name)}</option>
  `).join("");
  const templateChooser = !existing && portfolio.projectTemplates.length
    ? `
      <div class="${editorStyles.useTemplateRowClasses}">
        <label>
          Start with a project template
          <select name="projectTemplate">
            <option value="">Choose a template</option>
            ${templateOptions}
          </select>
        </label>
        <button type="button" class="${buttonStyles.quietButtonClasses}" data-action="use-project-template">Use template</button>
      </div>
    `
    : "";
  const coverStyle = project.cover
    ? `background-image:url('${escapeHtml(project.cover)}')`
    : "";
  const popupCoverHeight = project.popupCoverHeight ?? portfolio.settings.projectPopupCoverHeight;
  const proofBlocks = project.proof.map(renderProofBlock).join("");
  const submitLabel = existing ? "Save project" : "Add project";

  return `
    <div class="modal-backdrop [position:fixed] [z-index:10] [inset:0] [display:grid] [place-items:center] [padding:24px] [background:#28231f88] [backdrop-filter:blur(3px)] max-[520px]:[align-items:end] max-[520px]:[padding:0]" data-action="close-modal">
      <section class="modal ${formPlaceholderClasses} ${formStyles.projectModalClasses}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button class="modal-close [width:31px] [height:31px] [position:absolute] [top:18px] [right:18px] [border:1px_solid_#eee8e2] [border-radius:50%] [background:white] [color:#766f67] [font-size:20px] [cursor:pointer]" data-action="close-modal" aria-label="Close">×</button>
        <h2 id="modal-title">${existing ? "Edit project" : "Add a project"}</h2>
        ${templateChooser}
        <form data-form="project" data-id="${escapeHtml(project.id)}">
          <div class="form-grid [display:grid] [grid-template-columns:1.5fr_1fr] [gap:12px] max-[520px]:[grid-template-columns:1fr]">
            <label>
              Project name
              <input name="title" value="${escapeHtml(project.title)}" required maxlength="100" placeholder="A name people will remember" />
            </label>
            <label>
              From
              <input name="startDate" type="date" value="${escapeHtml(/^\d{4}-\d{2}-\d{2}$/.test(project.startDate || project.date) ? project.startDate || project.date : "")}" />
            </label>
            <label>
              To <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400]">optional</span>
              <input name="endDate" type="date" value="${escapeHtml(project.endDate ?? "")}" />
            </label>
          </div>
          <input type="hidden" name="legacyDate" value="${escapeHtml(project.date)}" />
          <label>
            A short description
            <textarea name="description" rows="3" maxlength="280" placeholder="What is this project about?">${escapeHtml(project.description)}</textarea>
          </label>
          <label>
            Link button placement in the read-more popup
            <select name="popupLinkButtonPosition">
              <option value="top" ${project.popupLinkButtonPosition === "top" ? "selected" : ""}>At the top, before the project story</option>
              <option value="story" ${project.popupLinkButtonPosition !== "top" ? "selected" : ""}>In the project story</option>
            </select>
          </label>
          <fieldset class="project-category-picker [display:grid] [gap:8px] [margin:0] [padding:11px] [border:1px_solid_var(--line)] [border-radius:8px]">
            Categories <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">select more than one with ⌘ / Ctrl</span>
            <div class="[display:grid] [gap:8px]">
              <span>Choose any categories that fit</span>
              ${categoryOptions || `<p class="settings-hint">Create a category first, or leave this project uncategorized.</p>`}
            </div>
          </fieldset>
          ${skillPicker}
          <label>
            Tags <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">separated by commas</span>
            <input name="tags" value="${escapeHtml(project.tags.join(", "))}" placeholder="illustration, personal, 2025" />
          </label>
          <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
            <label>
              Upload cover image
              <input name="coverFile" type="file" accept="image/*" />
            </label>
            <input type="hidden" name="coverStored" value="${escapeHtml(project.cover)}" />
            <input type="checkbox" name="removeCover" hidden />
            <button type="button" class="image-clear ${project.cover ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-setting-image" data-field="cover" aria-label="Remove cover image">×</button>
          </div>
          <div class="${formStyles.imagePositionControlClasses}">
            <span>Cover image position</span>
            <div class="image-position-preview [width:100%] [height:118px] [grid-column:1_/_-1] [border-radius:5px] [background-color:#f0eeeb] [background-repeat:no-repeat] [background-size:cover]" data-image-position-preview style="${coverStyle};background-position:${project.coverPositionX}% ${project.coverPositionY}%"></div>
            <label>
              Horizontal
              <output data-position-value="coverPositionX">${project.coverPositionX}%</output>
              <input name="coverPositionX" type="range" min="0" max="100" step="1" value="${project.coverPositionX}" />
            </label>
            <label>
              Vertical
              <output data-position-value="coverPositionY">${project.coverPositionY}%</output>
              <input name="coverPositionY" type="range" min="0" max="100" step="1" value="${project.coverPositionY}" />
            </label>
          </div>
          <div data-visible-when="image:cover" ${project.cover ? "" : "hidden"}>
            <label class="checkbox-setting [display:flex] [align-items:center] [gap:8px] [&_input]:[width:15px] [&_input]:[min-height:15px] [&_input]:[accent-color:var(--accent)]">
              <input name="useCustomPopupCoverHeight" type="checkbox" ${project.popupCoverHeight ? "checked" : ""} />
              Use a different cover height for this project
            </label>
            <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="useCustomPopupCoverHeight" ${project.popupCoverHeight ? "" : "hidden"}>
              <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
                Popup cover height
                <output class="popup-cover-height-value">${popupCoverHeight}px</output>
                <input name="popupCoverHeight" type="range" min="50" max="300" step="10" value="${popupCoverHeight}" ${project.popupCoverHeight ? "" : "disabled"} />
              </label>
            </div>
          </div>
          <div class="${editorStyles.proofHeadingClasses}">
            <div>
              <h3>Story behind it</h3>
              <p>Blocks appear in this order on the portfolio. Use the arrows to rearrange them.</p>
            </div>
            <div class="${editorStyles.proofAddClasses}">
              <button type="button" data-add-block="heading">+ Heading</button>
              <button type="button" data-add-block="paragraph">+ Text</button>
              <button type="button" data-add-block="image">+ Image</button>
              <button type="button" data-add-block="youtube">+ YouTube</button>
              <button type="button" data-add-block="youtube-playlist">+ YouTube playlist</button>
              <button type="button" data-add-block="spotify">+ Spotify</button>
              <button type="button" data-add-block="button">+ Link button</button>
            </div>
          </div>
          <div class="proof-block-list proof-blocks">${proofBlocks}</div>
          <div class="modal-footer [display:flex] [justify-content:end] [gap:8px] [margin-top:8px] [padding-top:13px] [border-top:1px_solid_#eee9e3]">
            <button type="button" class="${buttonStyles.quietButtonClasses}" data-action="close-modal">Cancel</button>
            <button type="submit" class="${buttonStyles.primaryButtonClasses}">${submitLabel} <span>→</span></button>
          </div>
        </form>
      </section>
    </div>
  `;
}

// render an editable story block.
export function renderProofBlock(block: ProofBlock, index: number): string {
  let field: string;

  if (block.type === "paragraph") {
    field = `<textarea aria-label="Paragraph content" name="proof-${index}-value" rows="3" placeholder="Tell the story…">${escapeHtml(block.value)}</textarea>`;
  } else if (block.type === "image") {
    const imageFit = block.imageFit ?? "contain";
    const imageStyle = [
      ...(block.value ? [] : ["display:none"]),
      `height:${imageFit === "cover" ? `${block.imageHeight ?? 320}px` : "auto"}`,
      `object-fit:${imageFit}`,
      `object-position:${block.imagePositionX ?? 50}% ${block.imagePositionY ?? 50}%`,
    ].join(";");

    field = `
      <span class="${editorStyles.proofImageControlClasses}">
        <img data-proof-image-preview src="${escapeHtml(block.value)}" alt="" style="${imageStyle}" />
        <input aria-label="Upload an image" name="proof-${index}-file" type="file" accept="image/*" />
        <input type="hidden" name="proof-${index}-value" value="${escapeHtml(block.value)}" />
        <details class="${editorStyles.proofImageSettingsClasses}">
          <summary>Adjust image display</summary>
          <label>
            Image fit
            <select name="proof-${index}-fit">
              <option value="cover" ${imageFit === "cover" ? "selected" : ""}>Crop to fill</option>
              <option value="contain" ${imageFit === "contain" ? "selected" : ""}>Fit entire image</option>
            </select>
          </label>
          <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="proof-${index}-fit:cover" ${imageFit === "cover" ? "" : "hidden"}>
            <label>
              Image height <output>${block.imageHeight ?? 320}px</output>
              <input name="proof-${index}-height" type="range" min="100" max="700" step="20" value="${block.imageHeight ?? 320}" />
            </label>
            <label>
              Horizontal crop <output>${block.imagePositionX ?? 50}%</output>
              <input name="proof-${index}-positionX" type="range" min="0" max="100" value="${block.imagePositionX ?? 50}" />
            </label>
            <label>
              Vertical crop <output>${block.imagePositionY ?? 50}%</output>
              <input name="proof-${index}-positionY" type="range" min="0" max="100" value="${block.imagePositionY ?? 50}" />
            </label>
          </div>
        </details>
      </span>
    `;
  } else if (block.type === "button") {
    field = `
      <label>Button label<input aria-label="Button label" name="proof-${index}-value" value="${escapeHtml(block.value)}" placeholder="Live demo" /></label>
      <label>Button URL<input aria-label="Button URL" name="proof-${index}-url" type="url" value="${escapeHtml(block.url ?? "")}" placeholder="https://example.com" /></label>
    `;
  } else {
    const mediaBlock = ["youtube", "youtube-playlist", "spotify"].includes(block.type);
    const label = block.type === "youtube-playlist" ? "YouTube playlist URL"
      : block.type === "spotify" ? "Spotify URL"
        : block.type === "youtube" ? "YouTube URL" : "Heading content";
    const inputType = mediaBlock ? 'type="url"' : "";
    const placeholder = block.type === "youtube" ? "https://youtu.be/…"
      : block.type === "youtube-playlist" ? "https://www.youtube.com/playlist?list=…"
        : block.type === "spotify" ? "https://open.spotify.com/track/…" : "A little heading";
    field = `<input aria-label="${label}" name="proof-${index}-value" ${inputType} value="${escapeHtml(block.value)}" placeholder="${placeholder}" />`;
  }

  const blockType = escapeHtml(block.type);

  return `
    <div class="${editorStyles.proofBlockClasses}" data-proof="${index}">
      <span class="proof-type [padding-top:12px] [color:#a09589] [font-size:8px] [text-transform:uppercase]">${blockType}</span>
      ${field}
      <input type="hidden" name="proof-${index}-type" value="${blockType}" />
      <div class="${editorStyles.proofBlockActionsClasses}">
        <button type="button" data-action="move-proof-block" data-direction="up" aria-label="Move ${blockType} up">↑</button>
        <button type="button" data-action="move-proof-block" data-direction="down" aria-label="Move ${blockType} down">↓</button>
        <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="remove-proof-block" data-remove-proof aria-label="Remove ${blockType}">×</button>
      </div>
    </div>
  `;
}

// read the project details and story blocks from the form.
export function collectProject(form: HTMLFormElement): Project {
  const data = new FormData(form);
  const proof: ProofBlock[] = [...form.querySelectorAll<HTMLElement>(".proof-block")].map((block) => {
    const type = block.querySelector<HTMLInputElement>('input[name$="-type"]')!.value as ProofBlock["type"];
    const value = block.querySelector<HTMLInputElement | HTMLTextAreaElement>('[name$="-value"]')?.value.trim() ?? "";
    if (type === "button") {
      return { type, value, url: block.querySelector<HTMLInputElement>('input[name$="-url"]')?.value.trim() ?? "" };
    }
    if (type !== "image") return { type, value };
    return {
      type, value,
      imageFit: block.querySelector<HTMLSelectElement>('select[name$="-fit"]')?.value as ProofBlock["imageFit"],
      imageHeight: Number(block.querySelector<HTMLInputElement>('input[name$="-height"]')?.value ?? 320),
      imagePositionX: Number(block.querySelector<HTMLInputElement>('input[name$="-positionX"]')?.value ?? 50),
      imagePositionY: Number(block.querySelector<HTMLInputElement>('input[name$="-positionY"]')?.value ?? 50),
    };
  }).filter((block) => block.type === "button" ? block.value || block.url : block.value);
  return {
    id: form.dataset.id!,
    title: String(data.get("title") || "").trim(),
    description: String(data.get("description") || "").trim(),
    date: String(
      data.get("startDate")
      || data.get("endDate")
      || (!/^\d{4}-\d{2}-\d{2}$/.test(String(data.get("legacyDate") || "")) ? data.get("legacyDate") : "")
      || "",
    ),
    startDate: String(data.get("startDate") || ""),
    endDate: String(data.get("endDate") || ""),
    categoryIds: [...form.querySelectorAll<HTMLInputElement>('input[name="categoryIds"]:checked')].map((input) => input.value),
    skillIds: [...form.querySelectorAll<HTMLInputElement>('input[name="skillIds"]:checked')].map((input) => input.value),
    tags: String(data.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean),
    cover: data.get("removeCover") === "on" ? "" : String(data.get("coverStored") || ""),
    coverPositionX: Number(data.get("coverPositionX") ?? 50),
    coverPositionY: Number(data.get("coverPositionY") ?? 50),
    popupCoverHeight: data.get("useCustomPopupCoverHeight") === "on" ? Number(data.get("popupCoverHeight") ?? 320) : undefined,
    popupLinkButtonPosition: data.get("popupLinkButtonPosition") === "top" ? "top" : "story",
    proof,
  };
}

// compress and save the project's selected images
export async function processProjectImageUploads(form: HTMLFormElement, project: Project): Promise<void> {
  const coverFile = form.querySelector<HTMLInputElement>('[name="coverFile"]')?.files?.[0];
  if (coverFile) project.cover = await compressImageFile(coverFile);
  const imageBlocks = [...form.querySelectorAll<HTMLElement>('.proof-block input[type="file"]')];
  for (const input of imageBlocks) {
    if (!(input instanceof HTMLInputElement) || !input.files?.[0]) continue;
    const valueInput = input.closest(".proof-block")?.querySelector<HTMLInputElement>('input[name$="-value"]');
    if (!valueInput) throw new Error("An uploaded project image is missing its content field.");
    valueInput.value = await compressImageFile(input.files[0]);
  }
  project.proof = [...form.querySelectorAll<HTMLElement>(".proof-block")].map((block) => {
    const type = block.querySelector<HTMLInputElement>('input[name$="-type"]')!.value as ProofBlock["type"];
    const value = block.querySelector<HTMLInputElement | HTMLTextAreaElement>('[name$="-value"]')?.value.trim() ?? "";
    if (type === "button") {
      return { type, value, url: block.querySelector<HTMLInputElement>('input[name$="-url"]')?.value.trim() ?? "" };
    }
    if (type !== "image") return { type, value };
    return {
      type, value,
      imageFit: block.querySelector<HTMLSelectElement>('select[name$="-fit"]')?.value as ProofBlock["imageFit"],
      imageHeight: Number(block.querySelector<HTMLInputElement>('input[name$="-height"]')?.value ?? 320),
      imagePositionX: Number(block.querySelector<HTMLInputElement>('input[name$="-positionX"]')?.value ?? 50),
      imagePositionY: Number(block.querySelector<HTMLInputElement>('input[name$="-positionY"]')?.value ?? 50),
    };
  }).filter((block) => block.type === "button" ? block.value || block.url : block.value);
  const invalidVideo = project.proof.find((block) => block.type === "youtube" && !youtubeEmbedUrl(block.value));
  if (invalidVideo) throw new Error(`This YouTube link is not recognized: ${invalidVideo.value}`);
  const invalidPlaylist = project.proof.find((block) => block.type === "youtube-playlist" && !youtubePlaylistEmbedUrl(block.value));
  if (invalidPlaylist) throw new Error(`This YouTube playlist link is not recognized: ${invalidPlaylist.value}`);
  const invalidSpotify = project.proof.find((block) => block.type === "spotify" && !spotifyEmbedUrl(block.value));
  if (invalidSpotify) throw new Error(`This Spotify link is not recognized: ${invalidSpotify.value}`);
  const invalidButton = project.proof.find((block) =>
    block.type === "button" && (!block.value || !isWebUrl(block.url ?? "")),
  );
  if (invalidButton) throw new Error(`Enter a valid http or https URL for "${invalidButton.value}".`);
}

function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// add a blank block to the project story
export function addProofBlock(container: HTMLElement, type: ProofBlock["type"]): void {
  const indices = [...container.querySelectorAll<HTMLElement>(".proof-block")].map((block) => Number(block.dataset.proof));
  const index = Math.max(-1, ...indices) + 1;
  container.insertAdjacentHTML("beforeend", renderProofBlock({ type, value: "" }, index));
  refreshProofBlockControls(container);
}

// bind controls that remove project story blocks
export function bindProofBlockRemoval(container: ParentNode): void {
  refreshProofBlockControls(container);
}

// keep story block move controls in the right state
export function refreshProofBlockControls(container: ParentNode): void {
  const blocks = [...container.querySelectorAll<HTMLElement>(".proof-block")];
  blocks.forEach((block, index) => {
    const up = block.querySelector<HTMLButtonElement>('[data-action="move-proof-block"][data-direction="up"]');
    const down = block.querySelector<HTMLButtonElement>('[data-action="move-proof-block"][data-direction="down"]');
    if (up) up.disabled = index === 0;
    if (down) down.disabled = index === blocks.length - 1;
  });
}
