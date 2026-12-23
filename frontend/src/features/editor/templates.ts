import { newId, type Portfolio, type ProjectTemplate, type ProofBlock } from "../../domain/portfolio";
import { escapeHtml } from "../../shared/html";
import { coverToneClasses, formPlaceholderClasses } from "../../shared/style-utilities";
import { refreshProofBlockControls, renderProofBlock } from "./projects";
import * as buttonStyles from "../../shared/styles/buttons";
import * as commonStyles from "../../shared/styles/common";
import * as editorStyles from "../../shared/styles/editor";
import * as formStyles from "../../shared/styles/forms";

// show saved templates in the editor.
export function renderProjectTemplates(portfolio: Portfolio): string {
  const templates = portfolio.projectTemplates ?? [];
  const templateContent = templates.length
    ? `
      <div class="template-gallery [display:grid] [grid-template-columns:repeat(3,_minmax(0,_1fr))] [gap:18px] max-[560px]:[grid-template-columns:1fr]">
        ${templates.map((template, index) => renderTemplateCard(template, index)).join("")}
      </div>
    `
    : `
      <div class="${commonStyles.emptyStateClasses}">
        <h2>No project templates yet</h2>
        <p>Create a reusable structure for similar projects.</p>
        <button class="${buttonStyles.outlineButtonClasses}" data-action="new-project-template">Create a template</button>
      </div>
    `;

  return `
    <section class="tab-page [width:min(1120px,_100%)] [min-height:100%] [margin:0_auto] [padding:50px_clamp(22px,_5vw,_70px)_55px] max-[780px]:[padding:36px_22px_45px] max-[520px]:[padding:29px_16px_38px]">
      <div class="${editorStyles.pageHeadingClasses}">
        <div>
          <h1>Project templates</h1>
          <p>Save a project structure to reuse when you add work.</p>
        </div>
        <button class="${buttonStyles.primaryButtonClasses}" data-action="new-project-template">
          <span class="plus [color:#f1b5a2] [font-size:19px] [font-weight:400] [line-height:0]">+</span> Add a template
        </button>
      </div>
      ${templateContent}
    </section>
  `;
}

function renderTemplateCard(template: ProjectTemplate, index: number): string {
  const tags = template.tags.length
    ? `
      <div class="tag-row [display:flex] [flex-wrap:wrap] [gap:5px] [margin-bottom:13px] [.public-gallery-copy_&]:[margin:0] [.featured-copy_&]:[justify-content:center] [.featured-copy_&]:[margin:13px_0_17px]">
        ${template.tags.map((tag) => `<span class="${commonStyles.tagClasses}">${escapeHtml(tag)}</span>`).join("")}
      </div>
    `
    : "";

  return `
    <article class="project-template-card [overflow:hidden] [border:1px_solid_var(--line)] [border-radius:10px] [background:#fff]">
      <div class="project-template-preview ${coverToneClasses(index)} ${editorStyles.projectTemplatePreviewClasses}">
        <span>${escapeHtml(template.name.slice(0, 1).toUpperCase())}</span>
      </div>
      <div class="project-template-copy [padding:15px] [&_h2]:[margin:0_0_6px] [&_h2]:[font-family:var(--serif)] [&_h2]:[font-size:18px] [&_h2]:[font-weight:500] [&_>_p]:[min-height:32px] [&_>_p]:[color:var(--muted)] [&_>_p]:[font-size:10px] [&_>_p]:[line-height:1.6]">
        <h2>${escapeHtml(template.name)}</h2>
        <p>${escapeHtml(template.description || "A reusable project structure.")}</p>
        ${tags}
        <div class="card-actions [display:flex] [align-items:center] [justify-content:space-between] [padding-top:10px] [border-top:1px_solid_#f0ede8]">
          <button class="text-button [border:0] [background:transparent] [color:#776d63] [font-size:10px] [cursor:pointer] [padding:2px_0] [font-weight:600] [&_span]:[margin-left:4px] [&_span]:[color:var(--accent)]" data-action="edit-project-template" data-id="${escapeHtml(template.id)}">Edit template</button>
          <button class="${editorStyles.deleteButtonClasses}" data-action="delete-project-template" data-id="${escapeHtml(template.id)}">Remove</button>
        </div>
      </div>
    </article>
  `;
}

// build the add or edit template dialog.
export function renderProjectTemplateModal(existing?: ProjectTemplate): string {
  const template = existing ?? {
    id: newId(),
    name: "",
    title: "",
    description: "",
    tags: [],
    proof: [],
  };
  const proofBlocks = template.proof.map(renderTemplateBlock).join("");
  const submitLabel = existing ? "Save template" : "Create template";

  return `
    <div class="modal-backdrop [position:fixed] [z-index:10] [inset:0] [display:grid] [place-items:center] [padding:24px] [background:#28231f88] [backdrop-filter:blur(3px)] max-[520px]:[align-items:end] max-[520px]:[padding:0]" data-action="close-modal">
      <section class="modal ${formPlaceholderClasses} ${formStyles.projectModalClasses}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button class="modal-close [width:31px] [height:31px] [position:absolute] [top:18px] [right:18px] [border:1px_solid_#eee8e2] [border-radius:50%] [background:white] [color:#766f67] [font-size:20px] [cursor:pointer]" data-action="close-modal" aria-label="Close">×</button>
        <h2 id="modal-title">${existing ? "Edit project template" : "New project template"}</h2>
        <p class="modal-intro [margin-bottom:22px] [color:#898279] [font-size:11px]">Set the starting details and story structure to reuse.</p>
        <form data-form="project-template" data-id="${escapeHtml(template.id)}">
          <label>
            Template name
            <input name="name" value="${escapeHtml(template.name)}" required maxlength="80" placeholder="e.g. Case study" />
          </label>
          <label>
            Default project title <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">optional</span>
            <input name="title" value="${escapeHtml(template.title)}" maxlength="100" placeholder="Leave blank to choose each time" />
          </label>
          <label>
            Default description
            <textarea name="description" rows="3" placeholder="Optional starting copy">${escapeHtml(template.description)}</textarea>
          </label>
          <label>
            Tags <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">comma separated</span>
            <input name="tags" value="${escapeHtml(template.tags.join(", "))}" placeholder="Branding, client work" />
          </label>
          <div class="${editorStyles.proofHeadingClasses}">
            <div>
              <h3>Story structure</h3>
              <p>Use text, headings, images, or video blocks.</p>
            </div>
            <div class="${editorStyles.proofAddClasses}">
              <button type="button" data-template-add-block="heading">+ Heading</button>
              <button type="button" data-template-add-block="paragraph">+ Text</button>
              <button type="button" data-template-add-block="image">+ Image</button>
              <button type="button" data-template-add-block="youtube">+ YouTube</button>
              <button type="button" data-template-add-block="youtube-playlist">+ YouTube playlist</button>
              <button type="button" data-template-add-block="spotify">+ Spotify</button>
              <button type="button" data-template-add-block="button">+ Link button</button>
            </div>
          </div>
          <div class="proof-block-list template-proof-blocks">${proofBlocks}</div>
          <div class="modal-footer [display:flex] [justify-content:end] [gap:8px] [margin-top:8px] [padding-top:13px] [border-top:1px_solid_#eee9e3]">
            <button type="button" class="${buttonStyles.quietButtonClasses}" data-action="close-modal">Cancel</button>
            <button type="submit" class="${buttonStyles.primaryButtonClasses}">${submitLabel}</button>
          </div>
        </form>
      </section>
    </div>
  `;
}

// render a single block in the template editor.
function renderTemplateBlock(block: ProofBlock): string {
  const field = block.type === "button"
    ? `<label>Button label<input name="templateBlockValue" value="${escapeHtml(block.value)}" placeholder="Live demo" /><input name="templateBlockUrl" type="url" value="${escapeHtml(block.url ?? "")}" placeholder="https://example.com" /></label>`
    : block.type === "paragraph"
    ? `<textarea name="templateBlockValue" rows="2" placeholder="Starting text, if useful">${escapeHtml(block.value)}</textarea>`
    : block.type === "image"
      ? `
        <span class="${editorStyles.proofImageControlClasses}">
          ${block.value ? `<img src="${escapeHtml(block.value)}" alt="" />` : ""}
          <input aria-label="Upload a template image" name="templateBlockFile" type="file" accept="image/*" />
          <input type="hidden" name="templateBlockValue" value="${escapeHtml(block.value)}" />
        </span>
      `
      : `<input name="templateBlockValue" ${["youtube", "youtube-playlist", "spotify"].includes(block.type) ? 'type="url"' : ""} value="${escapeHtml(block.value)}" placeholder="${block.type === "youtube" ? "https://youtu.be/…" : block.type === "youtube-playlist" ? "https://www.youtube.com/playlist?list=…" : block.type === "spotify" ? "https://open.spotify.com/track/…" : "Heading"}" />`;
  const blockType = escapeHtml(block.type);

  return `
    <div class="${editorStyles.proofBlockClasses}" data-template-block>
      <span class="proof-type [padding-top:12px] [color:#a09589] [font-size:8px] [text-transform:uppercase]">${blockType}</span>
      ${field}
      <input type="hidden" name="templateBlockType" value="${blockType}" />
      <div class="${editorStyles.proofBlockActionsClasses}">
        <button type="button" data-action="move-proof-block" data-direction="up" aria-label="Move ${blockType} up">↑</button>
        <button type="button" data-action="move-proof-block" data-direction="down" aria-label="Move ${blockType} down">↓</button>
        <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="remove-template-block">×</button>
      </div>
    </div>
  `;
}

// add a story block to the template form.
export function addProjectTemplateBlock(container: HTMLElement, type: ProofBlock["type"]): void {
  container.insertAdjacentHTML("beforeend", renderTemplateBlock({ type, value: "" }));
  refreshProofBlockControls(container);
}

// read the template details and story blocks from the form.
export function collectProjectTemplate(form: HTMLFormElement, existing?: ProjectTemplate): ProjectTemplate {
  const data = new FormData(form);
  const types = form.querySelectorAll<HTMLInputElement>('[name="templateBlockType"]');
  const values = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[name="templateBlockValue"]');
  const proof = [...types].map((input, index) => ({
    type: input.value as ProofBlock["type"],
    value: values[index]?.value.trim() ?? "",
    ...(input.value === "button" ? { url: input.closest<HTMLElement>(".proof-block")?.querySelector<HTMLInputElement>('[name="templateBlockUrl"]')?.value.trim() ?? "" } : {}),
  }));
  return {
    id: existing?.id ?? form.dataset.id ?? newId(),
    name: String(data.get("name") ?? "").trim(),
    title: String(data.get("title") ?? "").trim(),
    description: String(data.get("description") ?? "").trim(),
    tags: String(data.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean),
    proof,
  };
}

// apply a saved project template to a new project
export function applyProjectTemplate(form: HTMLFormElement, template: ProjectTemplate): void {
  const title = form.querySelector<HTMLInputElement>('[name="title"]');
  const description = form.querySelector<HTMLTextAreaElement>('[name="description"]');
  const tags = form.querySelector<HTMLInputElement>('[name="tags"]');
  if (title && template.title) title.value = template.title;
  if (description && template.description) description.value = template.description;
  if (tags && template.tags.length) tags.value = template.tags.join(", ");
  const proof = form.querySelector<HTMLDivElement>(".proof-blocks");
  if (proof) {
    proof.innerHTML = template.proof.map(renderProofBlock).join("");
    refreshProofBlockControls(proof);
  }
}

// add a sample set of categories and projects.
export function addStarter(portfolio: Portfolio, kind: string): void {
  const kits: Record<string, { categories: string[]; projects: [string, string, string][] }> = {
    creative: {
      categories: ["Art & illustration", "Design", "Little experiments"],
      projects: [
        ["A study in colour", "A playful collection of shapes, colour, and happy accidents.", "Art & illustration"],
        ["Objects for everyday", "A small series of objects designed to bring a little joy.", "Design"],
        ["Notes from the sketchbook", "An ongoing collection of ideas, sketches, and side quests.", "Little experiments"],
      ],
    },
    digital: {
      categories: ["Product design", "Frontend", "Research"],
      projects: [
        ["A calmer way to plan", "Rethinking a daily planning tool from the first sketch to the final details.", "Product design"],
        ["A tiny design system", "A warm, flexible component library made for a growing product.", "Frontend"],
        ["Listening before making", "A little research into the moments that matter to people.", "Research"],
      ],
    },
    art: {
      categories: ["Illustration", "Character work", "Experiments"],
      projects: [
        ["The garden at night", "A little imagined place filled with peculiar plants and softer light.", "Illustration"],
        ["People from elsewhere", "Character sketches for a world still taking shape.", "Character work"],
        ["Ink & happy accidents", "Small experiments in ink, texture, and mark-making.", "Experiments"],
      ],
    },
  };
  const kit = kits[kind] ?? kits.creative!;
  const ids = new Map<string, string>();

  for (const name of kit.categories) {
    const existing = portfolio.categories.find((category) => category.name === name);
    const categoryId = existing?.id ?? newId();
    if (!existing) {
      portfolio.categories.push({
        id: categoryId,
        name,
        summary: "",
        description: "A little collection of work and ideas.",
        parentId: "",
        featuredProjectIds: [],
        bannerPositionX: 50,
        bannerPositionY: 50,
      });
    }
    ids.set(name, categoryId);
  }

  for (const [title, description, category] of kit.projects) {
    if (portfolio.projects.some((project) => project.title === title)) continue;
    portfolio.projects.push({
      id: newId(),
      title,
      description,
      date: new Date().toISOString().slice(0, 10),
      categoryIds: [ids.get(category)!],
      tags: ["Starter project"],
      cover: "",
      coverPositionX: 50,
      coverPositionY: 50,
      proof: [
        { type: "heading", value: "The idea" },
        {
          type: "paragraph",
          value: "This space is yours to shape. Add a little story, show how it came together, and make it feel like you.",
        },
      ],
    });
  }
}
