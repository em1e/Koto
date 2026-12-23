import { newId, normalizePortfolio, type Portfolio, type ProofBlock, type Settings } from "../../domain/portfolio";
import { escapeHtml } from "../../shared/html";
import { compressImageFile } from "../../shared/media";
import {
  ApiError,
  deleteAppearanceTemplate,
  deletePortfolioReference,
  logout,
  saveAppearanceTemplate,
  savePortfolioPatch,
  updatePortfolioReference,
  updateAccount,
  type Account,
  type PortfolioPatch,
} from "../../shared/api";
import {
  addProofBlock,
  bindProofBlockRemoval,
  collectProject,
  processProjectImageUploads,
  refreshProofBlockControls,
  renderProjectModal,
} from "./projects";
import {
  collectCategory,
  processCategoryImageUploads,
  renderCategories,
  renderCategoryModal,
} from "./categories";
import {
  applySettingsValues,
  applyLayoutTemplate,
  bindSettingsPreview,
  collectAboutPageSettings,
  collectSettings,
  renderSettings,
  syncConditionalSettings,
  updateAboutLayoutChoice,
  updateLayoutChoice,
  updateThemeChoice,
} from "./settings";
import {
  addProjectTemplateBlock,
  addStarter,
  applyProjectTemplate,
  collectProjectTemplate,
  renderProjectTemplateModal,
  renderProjectTemplates,
} from "./templates";
import { renderProjects } from "./projects";
import { collectProfileEntry, renderProfileEntryModal, renderProfileTab } from "./profiles/profile-editor";
import { renderSocialLinkRow } from "./profiles/profile-content";
import { renderReferencesTab } from "./references";
import {
  collectLanguagesContent,
  collectProfileContent,
  collectSkillsContent,
  renderNewCustomSection,
  renderNewLanguage,
  renderNewSkill,
  renderNewSkillSection,
  renderSkillsTab,
  renderLanguagesTab,
} from "./profiles/profile-content";
import { slugify } from "../../shared/html";
import * as buttonStyles from "../../shared/styles/buttons";
import * as commonStyles from "../../shared/styles/common";
import * as editorStyles from "../../shared/styles/editor";

type EditorTab = "projects" | "categories" | "experience" | "education" | "hobbies" | "certifications" | "skills" | "languages" | "settings" | "templates" | "references";

function mergePortfolioPatches(current: PortfolioPatch | null, next: PortfolioPatch): PortfolioPatch {
  const merged: PortfolioPatch = {
    settings: { ...current?.settings, ...next.settings },
    projects: next.projects ?? current?.projects,
    categories: next.categories ?? current?.categories,
    projectTemplates: next.projectTemplates ?? current?.projectTemplates,
  };
  return merged;
}

function appearanceSettingsSnapshot(settings: Settings | Partial<Settings>): Partial<Settings> {
  const snapshot = structuredClone(settings);
  delete snapshot.portfolioPath;
  return snapshot;
}

function hasPortfolioPatch(patch: PortfolioPatch): boolean {
  return Boolean(
    (patch.settings && Object.keys(patch.settings).length)
    || patch.projects
    || patch.categories
    || patch.projectTemplates,
  );
}

function areSettingsValuesEqual(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (!left || !right || typeof left !== "object" || typeof right !== "object") return false;
  if (Array.isArray(left) !== Array.isArray(right)) return false;
  const leftRecord = left as Record<string, unknown>;
  const rightRecord = right as Record<string, unknown>;
  const leftKeys = Object.keys(leftRecord);
  const rightKeys = Object.keys(rightRecord);
  return leftKeys.length === rightKeys.length
    && leftKeys.every((key) => Object.hasOwn(rightRecord, key) && areSettingsValuesEqual(leftRecord[key], rightRecord[key]));
}

function changedSettings(previous: Settings, current: Settings): Partial<Settings> {
  const changedEntries = (Object.keys(current) as (keyof Settings)[])
    .filter((key) => key !== "portfolioPath" && !areSettingsValuesEqual(previous[key], current[key]))
    .map((key) => [key, current[key]]);
  return Object.fromEntries(changedEntries) as Partial<Settings>;
}

const imagePositionFieldByInput: Record<string, string> = {
  coverFile: "coverPositionX",
  bannerFile: "bannerPositionX",
  homepageBannerFile: "homepageBannerPositionX",
  backgroundImageFile: "backgroundImagePositionX",
};

// start the editor for the signedin portfolio
export function startEditor(
  app: HTMLDivElement,
  initialAccount: Account,
  initialPortfolio: Portfolio,
): void {
  let account = initialAccount;
  let slug = account.username;
  let portfolio = normalizePortfolio(initialPortfolio);
  portfolio.settings.portfolioPath = slug;
  portfolio.settings.contactEmail = account.email;
  let activeTab: EditorTab = "projects";
  const expandedCategoryIds = new Set<string>();
  let previewPreference: boolean | null = null;
  let previewFullWidth = false;
  let query = "";
  let saveState: "saved" | "saving" | "error" = "saved";
  let savePending: PortfolioPatch | null = null;
  let saveWorkerActive = false;
  let saveVersion = 0;
  let toastTimeout: number | undefined;

  // draw the editor shell and active tab
  function render(): void {
    const tabs = [
      ["projects", "Projects", portfolio.projects.length],
      ["categories", "Categories", portfolio.categories.length],
      ["experience", "Experience", portfolio.settings.experience.length],
      ["education", "Education", portfolio.settings.education.length],
      ["hobbies", "Hobbies", portfolio.settings.hobbies.length],
      ["certifications", "Certifications", portfolio.settings.certifications.length],
      ["skills", "Skills", null],
      ["languages", "Languages", null],
      ["settings", "Settings", null],
      ["templates", "Project templates", null],
      ["references", "References", portfolio.references?.length ?? 0],
    ] as const;
    const showProfilePicture = portfolio.settings.showProfilePicture && portfolio.settings.profilePicture;
    const avatarStyle = showProfilePicture
      ? `style="background-image:url('${escapeHtml(portfolio.settings.profilePicture)}')"`
      : "";
    const avatarContent = showProfilePicture
      ? ""
      : escapeHtml(portfolio.settings.title.slice(0, 1) || "K");
    const saveStatus = saveState === "saving"
      ? "Saving changes"
      : saveState === "error"
        ? "Could not save"
        : "";
    const tabButtons = tabs.map(([key, label, count]) => `
      <button class="tab ${activeTab === key ? "active" : ""} ${editorStyles.tabClasses}" data-tab="${key}" ${activeTab === key ? 'aria-current="page"' : ""}>
        ${label}
        ${count === null ? "" : `<span class="${editorStyles.tabCountClasses}">${count}</span>`}
      </button>
    `).join("");
    const mobileTabButtons = tabs.map(([key, label, count]) => `
      <button type="button" class="mobile-editor-tab ${activeTab === key ? "active" : ""}" data-tab="${key}" ${activeTab === key ? 'aria-current="page"' : ""}>
        <span>${label}</span>${count === null ? "" : `<span class="mobile-editor-tab-count">${count}</span>`}
      </button>
    `).join("");

    app.innerHTML = `
      <div class="${editorStyles.editorShellClasses}">
        <header class="editor-header [display:flex] [align-items:center] [gap:25px] [padding:0_clamp(22px,_5vw,_78px)] [background:rgba(255,255,255,.82)] [border-bottom:1px_solid_var(--line)] max-[780px]:[gap:14px] max-[780px]:[padding:0_19px] max-[520px]:[padding:0_14px]">
          <a class="${commonStyles.wordmarkClasses}" href="/${encodeURIComponent(slug)}" aria-label="View public portfolio">koto</a>
          <span class="header-divider [width:1px] [height:27px] [background:var(--line)] max-[780px]:[display:none]"></span>
          <div class="portfolio-id [display:flex] [align-items:center] [gap:11px]">
            <span class="${editorStyles.portfolioAvatarClasses}" ${avatarStyle}>${avatarContent}</span>
            <span class="${editorStyles.portfolioNameClasses}">
              <b>${escapeHtml(portfolio.settings.title)}</b>
            </span>
          </div>
          <div class="header-actions [display:flex] [align-items:center] [gap:13px] [margin-left:auto] max-[520px]:[gap:7px] [gap:10px]">
            <span class="save-state ${saveState === "error" ? "save-error" : ""} ${editorStyles.saveStateClasses}">
              <i></i>${saveStatus}
            </span>
            <a class="${buttonStyles.previewButtonClasses}" href="/${encodeURIComponent(slug)}" target="_blank" rel="noreferrer">Preview</a>
            <button type="button" class="${buttonStyles.logoutButtonClasses}" data-action="logout">Log out</button>
          </div>
          <div class="mobile-editor-menu-wrap">
            <button type="button" class="mobile-editor-menu-toggle" aria-expanded="false" aria-controls="mobile-editor-menu" aria-label="Open editor menu">
              <span></span><span></span><span></span>
            </button>
            <div class="mobile-editor-menu" id="mobile-editor-menu" hidden>
              <nav class="mobile-editor-menu-tabs" aria-label="Editor sections">${mobileTabButtons}</nav>
              <div class="mobile-editor-menu-actions">
                <a href="/${encodeURIComponent(slug)}" target="_blank" rel="noreferrer">Preview portfolio</a>
                <button type="button" data-action="logout">Log out</button>
              </div>
            </div>
          </div>
        </header>
        <nav class="${editorStyles.tabsClasses}" aria-label="Portfolio editor tabs">
          ${tabButtons}
          <span class="tabs-hint [align-self:center] [margin-left:auto] [color:#aaa49d] [font-family:var(--serif)] [font-size:12px] [font-style:italic] max-[780px]:[display:none]">Editor</span>
        </nav>
        <main class="editor-content [overflow-y:auto] [overscroll-behavior:contain] [scroll-behavior:smooth]">${renderTab()}</main>
        <div id="modal-root"></div>
        <div id="toast-root" aria-live="polite"></div>
      </div>
    `;
    bindRenderedInputs();
  }

  // select the content for the active tab
  function renderTab(): string {
    if (activeTab === "projects") return renderProjects(portfolio, query);
    if (activeTab === "categories") return renderCategories(portfolio, expandedCategoryIds);
    if (activeTab === "experience" || activeTab === "education" || activeTab === "hobbies" || activeTab === "certifications") {
      return renderProfileTab(activeTab, portfolio);
    }
    if (activeTab === "skills") return renderSkillsTab(portfolio.settings);
    if (activeTab === "languages") return renderLanguagesTab(portfolio.settings);
    if (activeTab === "settings") {
      const previewOpen = previewPreference ?? window.matchMedia("(min-width: 1100px)").matches;
      return renderSettings(portfolio, account, previewOpen, previewFullWidth);
    }
    if (activeTab === "references") return renderReferencesTab(portfolio);
    return renderProjectTemplates(portfolio);
  }

  // queue a portfolio save and update the status
  function updateSaveStatus(): void {
    const status = app.querySelector<HTMLElement>(".save-state");
    if (!status) return;
    status.classList.toggle("save-error", saveState === "error");
    status.replaceChildren(
      document.createElement("i"),
      document.createTextNode(saveState === "saving" ? "Saving changes" : saveState === "error" ? "Could not save" : ""),
    );
  }

  function renderActiveContent(): void {
    const content = app.querySelector<HTMLElement>(".editor-content");
    if (!content) return;
    const scrollTop = content.scrollTop;
    content.innerHTML = renderTab();
    content.scrollTop = scrollTop;
    bindRenderedInputs();
  }

  function updateEditorHeader(): void {
    const title = app.querySelector<HTMLElement>(".portfolio-name b");
    if (title) title.textContent = portfolio.settings.title;
    const portfolioUrl = `/${encodeURIComponent(slug)}`;
    const brandLink = app.querySelector<HTMLAnchorElement>(".editor-header > a");
    const previewLink = app.querySelector<HTMLAnchorElement>('.editor-header a[target="_blank"]');
    if (brandLink) brandLink.href = portfolioUrl;
    if (previewLink) previewLink.href = portfolioUrl;
    const avatar = app.querySelector<HTMLElement>(".portfolio-avatar");
    if (!avatar) return;
    if (portfolio.settings.showProfilePicture && portfolio.settings.profilePicture) {
      avatar.style.backgroundImage = `url("${portfolio.settings.profilePicture}")`;
      avatar.textContent = "";
    } else {
      avatar.style.backgroundImage = "";
      avatar.textContent = portfolio.settings.title.slice(0, 1) || "K";
    }
  }

  function startPendingSaves(): void {
    if (saveWorkerActive || !savePending) return;
    saveWorkerActive = true;
    void (async () => {
      while (savePending) {
        const patch = savePending;
        savePending = null;
        const version = saveVersion;
        try {
          await savePortfolioPatch(patch);
          if (version === saveVersion) {
            saveState = "saved";
            updateSaveStatus();
          }
        } catch (error: unknown) {
          if (version === saveVersion) {
            console.error("Could not save the Koto portfolio to the backend.", error);
            if (error instanceof ApiError && error.status === 401) {
              window.location.assign("/login");
              break;
            }
            saveState = "error";
            updateSaveStatus();
            notify(error instanceof Error ? error.message : "The portfolio could not be saved.");
          }
          if (!savePending) break;
          savePending = mergePortfolioPatches(patch, savePending);
        }
      }
    })().finally(() => {
      saveWorkerActive = false;
      if (savePending) startPendingSaves();
    });
  }

  function persist(refreshContent = false, patch?: PortfolioPatch): void {
    if (refreshContent) renderActiveContent();
    const nextPatch = patch ?? {
      settings: portfolio.settings,
      categories: portfolio.categories,
      projects: portfolio.projects,
      projectTemplates: portfolio.projectTemplates,
    };
    if (!hasPortfolioPatch(nextPatch)) {
      saveState = "saved";
      updateSaveStatus();
      return;
    }
    saveState = "saving";
    updateSaveStatus();
    saveVersion += 1;
    savePending = mergePortfolioPatches(savePending, nextPatch);
    startPendingSaves();
  }

  // show a short message after an editor action.
  function notify(message: string): void {
    const root = app.querySelector<HTMLDivElement>("#toast-root");
    if (!root) return;
    root.innerHTML = `<div class="toast [position:fixed] [z-index:20] [right:25px] [bottom:25px] [padding:12px_17px] [border:1px_solid_#e7dfd7] [border-radius:8px] [background:white] [box-shadow:0_7px_25px_#30282015] [color:#5e574f] [font-size:11px]">${escapeHtml(message)}</div>`;
    if (toastTimeout !== undefined) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      root.replaceChildren();
      toastTimeout = undefined;
    }, 3500);
  }

  async function withAppearanceTemplateSaving<T>(operation: () => Promise<T>): Promise<T> {
    saveState = "saving";
    updateSaveStatus();
    try {
      const result = await operation();
      saveState = saveWorkerActive || savePending ? "saving" : "saved";
      updateSaveStatus();
      return result;
    } catch (error) {
      saveState = "error";
      updateSaveStatus();
      throw error;
    }
  }

  function saveAppearanceTemplateWithStatus(
    template: Portfolio["appearanceTemplates"][number],
    position: number,
  ): Promise<void> {
    return withAppearanceTemplateSaving(() => saveAppearanceTemplate(template, position));
  }

  // clear the currently open dialog
  function closeModal(): void {
    app.querySelectorAll<HTMLImageElement>("#modal-root img[data-hobby-preview-url]").forEach((image) => {
      URL.revokeObjectURL(image.dataset.hobbyPreviewUrl ?? "");
    });
    app.querySelector<HTMLDivElement>("#modal-root")?.replaceChildren();
  }

  function renderHobbyUploadPreviews(form: HTMLFormElement, input: HTMLInputElement): void {
    const container = form.querySelector<HTMLElement>("[data-hobby-upload-previews]");
    if (!container) return;
    container.querySelectorAll<HTMLImageElement>("img[data-hobby-preview-url]").forEach((image) => {
      URL.revokeObjectURL(image.dataset.hobbyPreviewUrl ?? "");
    });
    const selected = form.querySelector<HTMLInputElement>('[name="bannerImage"]:checked')?.value ?? "";
    const hasSavedImages = form.querySelector(".saved-profile-images img") !== null;
    container.innerHTML = [...(input.files ?? [])].map((file, index) => {
      const url = URL.createObjectURL(file);
      const value = `upload:${index}`;
      const checked = selected === value || (!selected && !hasSavedImages && index === 0);
      return `
        <label class="[position:relative] [display:grid] [gap:4px] [padding:3px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff] [cursor:pointer] [&:has(input:checked)]:[border-color:var(--accent)] [&:has(input:checked)]:[box-shadow:0_0_0_2px_color-mix(in_srgb,_var(--accent)_15%,_transparent)] [&:focus-within]:[outline:2px_solid_var(--accent)] [&:focus-within]:[outline-offset:2px]">
          <input class="[position:absolute] [width:1px] [height:1px] [opacity:0]" type="radio" name="bannerImage" value="${value}" ${checked ? "checked" : ""} />
          <img class="[display:block] [width:80px] [height:64px] [border-radius:6px] [object-fit:cover]" src="${escapeHtml(url)}" data-hobby-preview-url="${escapeHtml(url)}" alt="Use new image ${index + 1} as the card banner" />
          <span class="[color:#625c55] [font-size:9px] [text-align:center]">New image ${index + 1}</span>
        </label>
      `;
    }).join("");
  }

  function updateHomeSectionOrder(form: HTMLFormElement, list: HTMLOListElement): void {
    const items = [...list.querySelectorAll<HTMLLIElement>("li[data-section-id]")];
    const orderInput = form.querySelector<HTMLInputElement>('[name="homeSectionOrder"]');
    if (orderInput) orderInput.value = items.map((item) => item.dataset.sectionId).filter(Boolean).join(",");
    items.forEach((item, index) => {
      const [up, down] = item.querySelectorAll<HTMLButtonElement>('[data-action="move-home-section"]');
      if (up) up.disabled = index === 0;
      if (down) down.disabled = index === items.length - 1;
    });
    form.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function refreshSkillSectionOptions(form: HTMLFormElement): void {
    const sections = [...form.querySelectorAll<HTMLElement>(".skill-section-entry")].map((entry) => ({
      id: entry.querySelector<HTMLInputElement>('[name="skillSectionId"]')?.value ?? "",
      name: entry.querySelector<HTMLInputElement>('[name="skillSectionName"]')?.value.trim() || "Untitled section",
    })).filter((section) => section.id);
    form.querySelectorAll<HTMLSelectElement>('[name="skillSection"]').forEach((select) => {
      const selected = select.value;
      select.replaceChildren(
        ...sections.map((section) => new Option(section.name, section.id, false, section.id === selected)),
        new Option("Uncategorized", "", false, !sections.some((section) => section.id === selected)),
      );
    });
  }

  function refreshSkillOrderControls(form: HTMLFormElement): void {
    const entries = [...form.querySelectorAll<HTMLElement>(".skill-entry")];
    entries.forEach((entry, index) => {
      const buttons = entry.querySelectorAll<HTMLButtonElement>('[data-action="move-skill"]');
      if (buttons[0]) buttons[0].disabled = index === 0;
      if (buttons[1]) buttons[1].disabled = index === entries.length - 1;
    });
  }

  let draggedSectionId: string | null = null;

  function showProfileEntryModal(tab: "experience" | "education" | "hobbies" | "certifications", id?: string): void {
    const modal = app.querySelector<HTMLDivElement>("#modal-root");
    if (!modal) return;
    if (tab === "experience") {
      const entry = portfolio.settings.experience.find((item) => item.id === id);
      modal.innerHTML = renderProfileEntryModal("experience", portfolio, entry);
    } else if (tab === "education") {
      const entry = portfolio.settings.education.find((item) => item.id === id);
      modal.innerHTML = renderProfileEntryModal("education", portfolio, entry);
    } else if (tab === "hobbies") {
      const entry = portfolio.settings.hobbies.find((item) => item.id === id);
      modal.innerHTML = renderProfileEntryModal("hobbies", portfolio, entry);
    } else {
      const entry = portfolio.settings.certifications.find((item) => item.id === id);
      modal.innerHTML = renderProfileEntryModal("certifications", portfolio, entry);
    }
  }

  // run the action selected from an editor control
  async function handleAction(action: string, button: HTMLElement): Promise<void> {
    if (action === "save-reference-settings") {
      const id = button.dataset.id;
      const card = button.closest<HTMLElement>("[data-reference-id]");
      if (!id || !card) return;
      const categoryIds = [...card.querySelectorAll<HTMLInputElement>("[data-reference-category]:checked")].map((input) => input.value);
      const visible = card.querySelector<HTMLInputElement>("[data-reference-visible]")?.checked ?? false;
      const showOnHomepage = card.querySelector<HTMLInputElement>("[data-reference-homepage]")?.checked ?? false;
      await updatePortfolioReference(id, { categoryIds, visible, showOnHomepage });
      const reference = portfolio.references?.find((item) => item.id === id);
      if (reference) Object.assign(reference, { categoryIds, visible, showOnHomepage });
      notify("Reference display settings saved.");
    } else if (action === "delete-reference") {
      const id = button.dataset.id;
      const reference = portfolio.references?.find((item) => item.id === id);
      if (!id || !reference || !window.confirm(`Delete the reference from ${reference.authorName}?`)) return;
      await deletePortfolioReference(id);
      portfolio.references = (portfolio.references ?? []).filter((item) => item.id !== id);
      renderActiveContent();
      notify("Reference deleted.");
    } else if (action === "clear-resume") {
      const form = button.closest<HTMLFormElement>("form");
      const stored = form?.querySelector<HTMLInputElement>('[name="resumePdfStored"]');
      const removed = form?.querySelector<HTMLInputElement>('[name="removeResumePdf"]');
      const file = form?.querySelector<HTMLInputElement>('[name="resumePdfFile"]');
      if (stored && removed && file) {
        stored.value = "";
        removed.checked = true;
        file.value = "";
        button.classList.add("hidden");
        const container = form?.querySelector<HTMLElement>("[data-resume-preview-container]");
        if (container) {
          const frame = container.querySelector<HTMLIFrameElement>("[data-resume-preview]");
          const previousUrl = frame ? imagePositionPreviews.get(frame) : undefined;
          if (previousUrl) URL.revokeObjectURL(previousUrl);
          const empty = document.createElement("p");
          empty.className = "[margin:0] [color:var(--muted)] [font-size:10px]";
          empty.textContent = "No resume uploaded.";
          container.replaceChildren(empty);
        }
      }
    } else if (action === "move-home-section") {
      const form = button.closest<HTMLFormElement>("form");
      const list = button.closest<HTMLOListElement>(".home-section-order");
      const item = button.closest<HTMLLIElement>("li[data-section-id]");
      if (!form || !list || !item) return;
      const siblings = [...list.children];
      const index = siblings.indexOf(item);
      const target = button.dataset.direction === "up" ? siblings[index - 1] : siblings[index + 1];
      if (!target) return;
      if (button.dataset.direction === "up") list.insertBefore(item, target);
      else list.insertBefore(target, item);
      updateHomeSectionOrder(form, list);
    } else if (action === "remove-existing-image") {
      const form = button.closest<HTMLFormElement>("form");
      button.closest(".existing-media-item")?.remove();
      form?.dispatchEvent(new Event("input", { bubbles: true }));
    } else if (action === "toggle-subcategories") {
      const list = button.parentElement?.querySelector<HTMLElement>(".subcategory-list");
      const expanded = button.getAttribute("aria-expanded") !== "true";
      const categoryId = button.dataset.categoryId;
      if (categoryId) {
        if (expanded) expandedCategoryIds.add(categoryId);
        else expandedCategoryIds.delete(categoryId);
      }
      if (list) list.hidden = !expanded;
      button.setAttribute("aria-expanded", String(expanded));
      button.textContent = expanded ? "Hide sub-categories" : `View sub-categories (${list?.children.length ?? 0})`;
    } else if (action === "add-custom-section") {
      const list = button.closest<HTMLFormElement>('[data-form="settings"]')?.querySelector<HTMLElement>(".custom-section-list");
      if (!list) return;
      list.insertAdjacentHTML("beforeend", renderNewCustomSection());
      list.lastElementChild?.querySelector<HTMLInputElement>('[data-field="title"]')?.focus();
    } else if (action === "remove-custom-section") {
      button.closest<HTMLElement>(".custom-section-entry")?.remove();
    } else if (action === "add-social-link") {
      const list = button.closest<HTMLFormElement>('[data-form="settings"]')?.querySelector<HTMLElement>(".social-links-settings");
      if (!list) return;
      list.insertAdjacentHTML("beforeend", renderSocialLinkRow());
      list.lastElementChild?.querySelector<HTMLInputElement>("[data-social-name]")?.focus();
    } else if (action === "remove-social-link") {
      const form = button.closest<HTMLFormElement>('[data-form="settings"]');
      const list = form?.querySelector<HTMLElement>(".social-links-settings");
      button.closest<HTMLElement>(".social-link-setting")?.remove();
      if (list && !list.children.length) list.insertAdjacentHTML("beforeend", renderSocialLinkRow());
    } else if (action === "add-skill") {
      const list = button.closest<HTMLFormElement>('[data-form="skills"]')?.querySelector<HTMLElement>(".skill-catalog-list");
      if (!list) return;
      const currentCount = list.querySelectorAll(".skill-entry").length;
      list.insertAdjacentHTML("beforeend", renderNewSkill(portfolio.settings.skillSections, currentCount, currentCount + 1));
      const form = button.closest<HTMLFormElement>('[data-form="skills"]');
      if (form) refreshSkillOrderControls(form);
      list.lastElementChild?.querySelector<HTMLInputElement>('[name="skillName"]')?.focus();
    } else if (action === "move-skill") {
      const form = button.closest<HTMLFormElement>('[data-form="skills"]');
      const list = button.closest<HTMLElement>(".skill-catalog-list");
      const entry = button.closest<HTMLElement>(".skill-entry");
      if (!form || !list || !entry) return;
      const siblings = [...list.children];
      const index = siblings.indexOf(entry);
      const target = button.dataset.direction === "up" ? siblings[index - 1] : siblings[index + 1];
      if (!target) return;
      if (button.dataset.direction === "up") list.insertBefore(entry, target);
      else list.insertBefore(target, entry);
      refreshSkillOrderControls(form);
      form.dispatchEvent(new Event("input", { bubbles: true }));
    } else if (action === "remove-skill") {
      const form = button.closest<HTMLFormElement>('[data-form="skills"]');
      button.closest<HTMLElement>(".skill-entry")?.remove();
      if (form) refreshSkillOrderControls(form);
    } else if (action === "add-skill-section") {
      const form = button.closest<HTMLFormElement>('[data-form="skills"]');
      const list = form?.querySelector<HTMLElement>(".skill-sections-list");
      if (!list) return;
      list.insertAdjacentHTML("beforeend", renderNewSkillSection());
      list.lastElementChild?.querySelector<HTMLInputElement>('[name="skillSectionName"]')?.focus();
      if (form) refreshSkillSectionOptions(form);
    } else if (action === "remove-skill-section") {
      const form = button.closest<HTMLFormElement>('[data-form="skills"]');
      button.closest<HTMLElement>(".skill-section-entry")?.remove();
      if (form) refreshSkillSectionOptions(form);
    } else if (action === "add-language") {
      const list = button.closest<HTMLFormElement>('[data-form="languages"]')?.querySelector<HTMLElement>(".language-list");
      if (!list) return;
      list.insertAdjacentHTML("beforeend", renderNewLanguage());
      list.lastElementChild?.querySelector<HTMLInputElement>('[name="languageName"]')?.focus();
    } else if (action === "remove-language") {
      button.closest<HTMLElement>(".language-entry")?.remove();
    } else if (action === "add-experience-entry" || action === "add-education-entry" || action === "add-hobbies-entry" || action === "add-certifications-entry") {
      const tab = action === "add-experience-entry" ? "experience" : action === "add-education-entry" ? "education" : action === "add-hobbies-entry" ? "hobbies" : "certifications";
      showProfileEntryModal(tab);
    } else if (action === "edit-profile-entry") {
      const tab = button.dataset.tab;
      if (tab === "experience" || tab === "education" || tab === "hobbies" || tab === "certifications") {
        showProfileEntryModal(tab, button.dataset.id);
      }
    } else if (action === "delete-profile-entry") {
      const tab = button.dataset.tab;
      const id = button.dataset.id;
      if (!id || (tab !== "experience" && tab !== "education" && tab !== "hobbies" && tab !== "certifications")) return;
      const entries = tab === "experience"
        ? portfolio.settings.experience
        : tab === "education"
          ? portfolio.settings.education
          : tab === "hobbies"
            ? portfolio.settings.hobbies
            : portfolio.settings.certifications;
      const entry = entries.find((item) => item.id === id);
      if (!entry) return;
      const label = tab === "experience"
        ? portfolio.settings.experience.find((item) => item.id === id)?.role || "this role"
        : tab === "education"
          ? portfolio.settings.education.find((item) => item.id === id)?.qualification || portfolio.settings.education.find((item) => item.id === id)?.institution || "this education entry"
          : tab === "hobbies"
            ? portfolio.settings.hobbies.find((item) => item.id === id)?.name || "this hobby"
            : portfolio.settings.certifications.find((item) => item.id === id)?.name || "this certification";
      if (!window.confirm(`Remove "${label}"? This cannot be undone.`)) return;
      if (tab === "experience") portfolio.settings.experience = portfolio.settings.experience.filter((item) => item.id !== id);
      else if (tab === "education") portfolio.settings.education = portfolio.settings.education.filter((item) => item.id !== id);
      else if (tab === "hobbies") portfolio.settings.hobbies = portfolio.settings.hobbies.filter((item) => item.id !== id);
      else portfolio.settings.certifications = portfolio.settings.certifications.filter((item) => item.id !== id);
      const settingsPatch = tab === "experience"
        ? { experience: portfolio.settings.experience }
        : tab === "education"
          ? { education: portfolio.settings.education }
          : tab === "hobbies"
            ? { hobbies: portfolio.settings.hobbies }
            : { certifications: portfolio.settings.certifications };
      persist(true, { settings: settingsPatch });
    } else if (action === "toggle-home-featured") {
      const id = button.dataset.id;
      if (!id) return;
      const featuredIds = portfolio.settings.homeFeaturedProjectIds.filter((featuredId) => featuredId !== id);
      if (featuredIds.length === portfolio.settings.homeFeaturedProjectIds.length) featuredIds.push(id);
      portfolio.settings.homeFeaturedProjectIds = featuredIds;
      persist(true, { settings: { homeFeaturedProjectIds: portfolio.settings.homeFeaturedProjectIds } });
    } else if (action === "toggle-category-featured") {
      const category = portfolio.categories.find((item) => item.id === button.dataset.categoryId);
      const id = button.dataset.id;
      if (!category || !id) return;
      const featuredIds = new Set(category.featuredProjectIds ?? []);
      if (featuredIds.has(id)) featuredIds.delete(id);
      else featuredIds.add(id);
      category.featuredProjectIds = [...featuredIds];
      persist(true, { categories: portfolio.categories });
    } else if (action === "new-project") {
      app.querySelector<HTMLDivElement>("#modal-root")!.innerHTML = renderProjectModal(portfolio);
      bindProofBlockRemoval(app.querySelector("#modal-root")!);
    } else if (action === "edit-project") {
      const project = portfolio.projects.find((item) => item.id === button.dataset.id);
      if (project) {
        app.querySelector<HTMLDivElement>("#modal-root")!.innerHTML = renderProjectModal(portfolio, project);
        bindProofBlockRemoval(app.querySelector("#modal-root")!);
      }
    } else if (action === "new-category") {
      app.querySelector<HTMLDivElement>("#modal-root")!.innerHTML = renderCategoryModal(portfolio, undefined, button.dataset.parent || "");
    } else if (action === "edit-category") {
      const category = portfolio.categories.find((item) => item.id === button.dataset.id);
      if (category) app.querySelector<HTMLDivElement>("#modal-root")!.innerHTML = renderCategoryModal(portfolio, category);
    } else if (action === "save-appearance-template") {
      const form = app.querySelector<HTMLFormElement>('[data-form="settings"]');
      if (!form) return;
      const name = window.prompt("Name this theme");
      if (!name?.trim()) return;
      if (await saveSettingsFormValues(form) === null) return;
      const template = {
        id: newId(),
        name: name.trim().slice(0, 60),
        settings: appearanceSettingsSnapshot(portfolio.settings),
      };
      await saveAppearanceTemplateWithStatus(template, portfolio.appearanceTemplates.length);
      portfolio.appearanceTemplates.push(template);
      renderActiveContent();
      notify("Theme template saved.");
    } else if (action === "duplicate-appearance-template") {
      const source = portfolio.appearanceTemplates.find((item) => item.id === button.dataset.id);
      const form = app.querySelector<HTMLFormElement>('[data-form="settings"]');
      if (!source || !form) return;
      const name = window.prompt("Name the duplicated theme", `${source.name} copy`);
      if (!name?.trim()) return;
      if (await saveSettingsFormValues(form) === null) return;
      const template = {
        id: newId(),
        name: name.trim().slice(0, 60),
        settings: appearanceSettingsSnapshot(source.settings),
      };
      await saveAppearanceTemplateWithStatus(template, portfolio.appearanceTemplates.length);
      portfolio.appearanceTemplates.push(template);
      renderActiveContent();
      notify("Theme template duplicated.");
    } else if (action === "overwrite-appearance-template") {
      const template = portfolio.appearanceTemplates.find((item) => item.id === button.dataset.id);
      const form = app.querySelector<HTMLFormElement>('[data-form="settings"]');
      if (!template || !form || !window.confirm(`Overwrite "${template.name}" with the current settings?`)) return;
      if (await saveSettingsFormValues(form) === null) return;
      const templateIndex = portfolio.appearanceTemplates.findIndex((item) => item.id === template.id);
      if (templateIndex < 0) return;
      const updatedTemplate = {
        ...template,
        settings: appearanceSettingsSnapshot(portfolio.settings),
      };
      await saveAppearanceTemplateWithStatus(updatedTemplate, templateIndex);
      portfolio.appearanceTemplates[templateIndex] = updatedTemplate;
      renderActiveContent();
      notify("Theme template overwritten.");
    } else if (action === "apply-appearance-template") {
      const template = portfolio.appearanceTemplates.find((item) => item.id === button.dataset.id);
      const form = app.querySelector<HTMLFormElement>('[data-form="settings"]');
      if (template && form) {
        applySettingsValues(form, template.settings);
      }
    } else if (action === "delete-appearance-template") {
      const template = portfolio.appearanceTemplates.find((item) => item.id === button.dataset.id);
      if (!template || !window.confirm(`Delete the "${template.name}" theme?`)) return;
      await withAppearanceTemplateSaving(() => deleteAppearanceTemplate(template.id));
      portfolio.appearanceTemplates = portfolio.appearanceTemplates.filter((item) => item.id !== template.id);
      renderActiveContent();
      notify("Theme template deleted.");
    } else if (action === "logout") {
      void logout()
        .then(() => window.location.assign("/login"))
        .catch((error: unknown) => {
          notify(error instanceof Error ? error.message : "Could not log out.");
        });
    } else if (action === "close-modal") {
      const cancel = button instanceof HTMLButtonElement && button.textContent?.trim() === "Cancel";
      const modalForm = app.querySelector<HTMLFormElement>(
        '#modal-root form[data-form="project"], #modal-root form[data-form="category"], #modal-root form[data-form="profile-entry"]',
      );
      if (!cancel && modalForm) {
        if (!modalForm.reportValidity()) return;
        modalForm.requestSubmit();
        return;
      }
      closeModal();
    } else if (action === "delete-project") {
      const project = portfolio.projects.find((item) => item.id === button.dataset.id);
      if (!project || !window.confirm(`Remove "${project.title}"? This cannot be undone.`)) return;
      portfolio.projects = portfolio.projects.filter((item) => item.id !== button.dataset.id);
      portfolio.settings.homeFeaturedProjectIds = portfolio.settings.homeFeaturedProjectIds.filter((id) => id !== button.dataset.id);
      portfolio.categories.forEach((category) => {
        category.featuredProjectIds = (category.featuredProjectIds ?? [])
          .filter((id) => id !== button.dataset.id);
      });
      persist(true, {
        projects: portfolio.projects,
        categories: portfolio.categories,
        settings: { homeFeaturedProjectIds: portfolio.settings.homeFeaturedProjectIds },
      });
    } else if (action === "toggle-project-menu") {
      const menu = button.parentElement?.querySelector<HTMLElement>(".project-actions-menu");
      const open = menu?.hidden ?? true;
      app.querySelectorAll<HTMLElement>(".project-actions-menu").forEach((item) => { item.hidden = true; });
      app.querySelectorAll<HTMLButtonElement>(".card-menu").forEach((item) => item.setAttribute("aria-expanded", "false"));
      if (menu) {
        menu.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
      }
    } else if (action === "toggle-category-menu") {
      const menu = button.parentElement?.querySelector<HTMLElement>(".category-actions-menu");
      const open = menu?.hidden ?? true;
      app.querySelectorAll<HTMLElement>(".category-actions-menu").forEach((item) => { item.hidden = true; });
      app.querySelectorAll<HTMLButtonElement>(".category-menu-trigger").forEach((item) => item.setAttribute("aria-expanded", "false"));
      if (menu) {
        menu.hidden = !open;
        button.setAttribute("aria-expanded", String(open));
      }
    } else if (action === "move-proof-block") {
      const block = button.closest<HTMLElement>(".proof-block");
      const parent = block?.parentElement;
      if (block && parent) {
        if (button.dataset.direction === "up" && block.previousElementSibling) {
          parent.insertBefore(block, block.previousElementSibling);
        } else if (button.dataset.direction === "down" && block.nextElementSibling) {
          parent.insertBefore(block.nextElementSibling, block);
        }
        refreshProofBlockControls(parent);
      }
    } else if (action === "remove-proof-block") {
      const parent = button.closest(".proof-block")?.parentElement;
      button.closest(".proof-block")?.remove();
      if (parent) refreshProofBlockControls(parent);
    } else if (action === "duplicate-project") {
      const project = portfolio.projects.find((item) => item.id === button.dataset.id);
      if (project) {
        portfolio.projects.unshift({
          ...project,
          id: newId(),
          title: `${project.title.slice(0, 94)} (copy)`,
          categoryIds: [...project.categoryIds],
          tags: [...project.tags],
          proof: project.proof.map((block) => ({ ...block })),
        });
        persist(true, { projects: portfolio.projects });
      }
    } else if (action === "delete-category") {
      const category = portfolio.categories.find((item) => item.id === button.dataset.id);
      if (!category) return;
      const hasChildren = portfolio.categories.some((item) => item.parentId === category.id);
      const subcategoryNote = hasChildren ? " and its sub-categories" : "";
      const confirmMessage = `Remove "${category.name}"${subcategoryNote}? Projects will be kept but disconnected from it.`;
      if (!window.confirm(confirmMessage)) return;
      const deleted = new Set([button.dataset.id!]);
      portfolio.categories.forEach((category) => {
        if (category.parentId === button.dataset.id) deleted.add(category.id);
      });
      portfolio.categories = portfolio.categories.filter((category) => !deleted.has(category.id));
      portfolio.projects.forEach((project) => {
        project.categoryIds = project.categoryIds.filter((categoryId) => !deleted.has(categoryId));
      });
      portfolio.categories.forEach((category) => {
        category.featuredProjectIds = (category.featuredProjectIds ?? [])
          .filter((id) => portfolio.projects.some((project) => project.id === id));
      });
      persist(true, { categories: portfolio.categories, projects: portfolio.projects });
    } else if (action === "apply-template") {
      addStarter(portfolio, button.dataset.template!);
      activeTab = "projects";
      persist(true, { categories: portfolio.categories, projects: portfolio.projects });
    } else if (action === "new-project-template") {
      app.querySelector<HTMLDivElement>("#modal-root")!.innerHTML = renderProjectTemplateModal();
    } else if (action === "edit-project-template") {
      const template = portfolio.projectTemplates.find((item) => item.id === button.dataset.id);
      if (template) app.querySelector<HTMLDivElement>("#modal-root")!.innerHTML = renderProjectTemplateModal(template);
    } else if (action === "delete-project-template") {
      const template = portfolio.projectTemplates.find((item) => item.id === button.dataset.id);
      if (!template || !window.confirm(`Remove the "${template.name}" template?`)) return;
      portfolio.projectTemplates = portfolio.projectTemplates.filter((item) => item.id !== button.dataset.id);
      persist(true, { projectTemplates: portfolio.projectTemplates });
    } else if (action === "use-project-template") {
      const modal = app.querySelector<HTMLDivElement>("#modal-root");
      const templateId = modal?.querySelector<HTMLSelectElement>('[name="projectTemplate"]')?.value;
      const template = portfolio.projectTemplates.find((item) => item.id === templateId);
      const form = modal?.querySelector<HTMLFormElement>('[data-form="project"]');
      if (template && form) {
        applyProjectTemplate(form, template);
        bindProofBlockRemoval(form);
      }
    } else if (action === "remove-template-block") {
      const parent = button.closest(".proof-block")?.parentElement;
      button.closest(".proof-block")?.remove();
      if (parent) refreshProofBlockControls(parent);
    }
  }

  const imagePositionPreviews = new WeakMap<HTMLElement, string>();
  app.addEventListener("input", (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.name === "skillSectionName") {
      const form = target.closest<HTMLFormElement>('[data-form="skills"]');
      if (form) refreshSkillSectionOptions(form);
    }
    if (!(target instanceof HTMLInputElement) || target.name !== "profileUsername") return;
    const preview = target.closest("form")?.querySelector<HTMLElement>("[data-portfolio-path-preview]");
    if (preview) preview.textContent = slugify(target.value);
  });
  app.addEventListener("input", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "range") return;
    const label = input.closest("label");
    const output = label?.querySelector("output");
    if (output) {
      const percent = input.name.endsWith("positionX") || input.name.endsWith("positionY") || input.name.endsWith("PositionX") || input.name.endsWith("PositionY");
      output.value = `${input.value}${percent ? "%" : "px"}`;
    }
    if (input.closest(".image-position-control")) {
      const control = input.closest<HTMLElement>(".image-position-control")!;
      const preview = control.querySelector<HTMLElement>("[data-image-position-preview]");
      const x = control.querySelector<HTMLInputElement>('input[name$="PositionX"]')?.value ?? "50";
      const y = control.querySelector<HTMLInputElement>('input[name$="PositionY"]')?.value ?? "50";
      preview?.style.setProperty("background-position", `${x}% ${y}%`);
    }
    const imageControl = input.closest<HTMLElement>(".proof-image-control");
    if (imageControl) {
      const image = imageControl.querySelector<HTMLImageElement>("[data-proof-image-preview]");
      const height = imageControl.querySelector<HTMLInputElement>('input[name$="-height"]')?.value ?? "320";
      const fit = imageControl.querySelector<HTMLSelectElement>('select[name$="-fit"]')?.value ?? "contain";
      const x = imageControl.querySelector<HTMLInputElement>('input[name$="-positionX"]')?.value ?? "50";
      const y = imageControl.querySelector<HTMLInputElement>('input[name$="-positionY"]')?.value ?? "50";
      if (image) {
        image.style.height = `${height}px`;
        image.style.objectFit = fit;
        image.style.objectPosition = `${x}% ${y}%`;
      }
    }
    if (input.name === "popupCoverHeight") {
      const value = input.closest("label")?.querySelector<HTMLOutputElement>("output");
      if (value) value.value = `${input.value}px`;
    }
  });
  app.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "file") return;
    const file = input.files?.[0];
    if (file && input.name === "profilePictureFile") {
      const container = input.closest("form")?.querySelector<HTMLElement>("[data-profile-picture-preview-container]");
      if (container) {
        const previous = container.querySelector<HTMLImageElement>("[data-profile-picture-preview]");
        const previousUrl = previous ? imagePositionPreviews.get(previous) : undefined;
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const image = previous ?? document.createElement("img");
        const url = URL.createObjectURL(file);
        imagePositionPreviews.set(image, url);
        image.dataset.profilePicturePreview = "";
        image.alt = "Selected profile picture preview";
        image.className = "[max-width:180px] [max-height:180px] [border-radius:8px] [object-fit:cover]";
        image.src = url;
        container.replaceChildren(image);
        input.closest("form")?.querySelector<HTMLButtonElement>('[data-field="profilePicture"]')?.classList.remove("hidden");
      }
      return;
    }
    if (file && input.name === "resumePdfFile") {
      const container = input.closest("form")?.querySelector<HTMLElement>("[data-resume-preview-container]");
      if (container) {
        const previous = container.querySelector<HTMLIFrameElement>("[data-resume-preview]");
        const previousUrl = previous ? imagePositionPreviews.get(previous) : undefined;
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const frame = previous ?? document.createElement("iframe");
        const url = URL.createObjectURL(file);
        imagePositionPreviews.set(frame, url);
        frame.dataset.resumePreview = "";
        frame.title = `Preview of ${file.name}`;
        frame.className = "[width:100%] [height:280px] [border:1px_solid_var(--line)] [border-radius:8px]";
        frame.src = url;
        container.replaceChildren(frame);
        input.closest("form")?.querySelector<HTMLButtonElement>('[data-action="clear-resume"]')?.classList.remove("hidden");
        const link = document.createElement("span");
        link.textContent = file.name;
        container.append(link);
      }
      return;
    }
    if (input.name.startsWith("proof-") && input.name.endsWith("-file")) {
      const preview = input.closest(".proof-image-control")?.querySelector<HTMLImageElement>("[data-proof-image-preview]");
      if (file && preview) {
        const previousUrl = imagePositionPreviews.get(preview);
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const objectUrl = URL.createObjectURL(file);
        imagePositionPreviews.set(preview, objectUrl);
        preview.src = objectUrl;
        preview.style.display = "block";
      }
      return;
    }
    const positionField = imagePositionFieldByInput[input.name];
    if (!positionField) return;
    const selectedFile = input.files?.[0];
    const preview = input.closest("form")?.querySelector<HTMLInputElement>(`[name="${positionField}"]`)?.closest(".image-position-control")?.querySelector<HTMLElement>("[data-image-position-preview]");
    if (!selectedFile || !preview) return;
    const previousUrl = imagePositionPreviews.get(preview);
    if (previousUrl) URL.revokeObjectURL(previousUrl);
    const objectUrl = URL.createObjectURL(selectedFile);
    imagePositionPreviews.set(preview, objectUrl);
    preview.style.backgroundImage = `url("${objectUrl}")`;
  });

  async function saveSettingsFormValues(form: HTMLFormElement): Promise<Partial<Settings> | null> {
    const previousSettings = portfolio.settings;
    const desiredUsername = form.querySelector<HTMLInputElement>('[name="profileUsername"]')?.value.trim() ?? account.username;
    const desiredEmail = form.querySelector<HTMLInputElement>('[name="profileEmail"]')?.value.trim() ?? account.email;
    const currentPassword = form.querySelector<HTMLInputElement>('[name="currentPassword"]')?.value ?? "";
    const newPassword = form.querySelector<HTMLInputElement>('[name="newPassword"]')?.value ?? "";
    const confirmNewPassword = form.querySelector<HTMLInputElement>('[name="confirmNewPassword"]')?.value ?? "";
    if (newPassword && newPassword !== confirmNewPassword) {
      notify("The new passwords do not match.");
      return null;
    }
    const accountChanged = desiredUsername !== account.username || desiredEmail !== account.email || Boolean(newPassword);
    if (accountChanged && !currentPassword) {
      notify("Enter your current password to update account details.");
      return null;
    }
    let settings: Settings;
    const bannerFile = form.querySelector<HTMLInputElement>('[name="homepageBannerFile"]')?.files?.[0];
    try {
      const accountContent = await collectProfileContent(form, portfolio.settings);
      settings = collectAboutPageSettings(
        form,
        collectSettings(form, portfolio.settings),
      );
      if (bannerFile) settings.homepageBanner = await compressImageFile(bannerFile);
      const backgroundFile = form.querySelector<HTMLInputElement>('[name="backgroundImageFile"]')?.files?.[0];
      if (backgroundFile) settings.backgroundImage = await compressImageFile(backgroundFile);
      settings = { ...settings, ...accountContent };
      if (accountChanged) {
        account = await updateAccount({ username: desiredUsername, email: desiredEmail, currentPassword, newPassword });
        slug = account.username;
        history.replaceState(null, "", `/edit/${encodeURIComponent(slug)}`);
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : "The settings could not be saved.");
      return null;
    }
    settings.portfolioPath = account.username;
    settings.contactEmail = account.email;
    const validSkillIds = new Set(settings.skillCatalog.map((skill) => skill.id));
    const retainKnownSkills = (skillIds: string[] | undefined): string[] =>
      (skillIds ?? []).filter((id) => validSkillIds.has(id));
    portfolio.projects.forEach((project) => {
      if (project.skillIds && project.skillIds.some((id) => !validSkillIds.has(id))) {
        project.skillIds = retainKnownSkills(project.skillIds);
      }
    });
    portfolio.categories.forEach((category) => {
      if (category.skillIds && category.skillIds.some((id) => !validSkillIds.has(id))) {
        category.skillIds = retainKnownSkills(category.skillIds);
      }
    });
    settings.experience.forEach((item) => {
      if (item.skillIds && item.skillIds.some((id) => !validSkillIds.has(id))) item.skillIds = retainKnownSkills(item.skillIds);
    });
    settings.education.forEach((item) => {
      if (item.skillIds && item.skillIds.some((id) => !validSkillIds.has(id))) item.skillIds = retainKnownSkills(item.skillIds);
    });
    settings.certifications.forEach((item) => {
      if (item.skillIds && item.skillIds.some((id) => !validSkillIds.has(id))) item.skillIds = retainKnownSkills(item.skillIds);
    });
    portfolio.settings = settings;
    updateEditorHeader();
    return changedSettings(previousSettings, settings);
  }

  // save the form that was submitted in the editor.
  async function handleSubmit(event: SubmitEvent): Promise<void> {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.dataset.form) return;
    event.preventDefault();
    let patch: PortfolioPatch = {};
    if (form.dataset.form === "project") {
      const project = collectProject(form);
      try {
        await processProjectImageUploads(form, project);
      } catch (error) {
        notify(error instanceof Error ? error.message : "The project media could not be processed.");
        return;
      }

      const index = portfolio.projects.findIndex((item) => item.id === project.id);
      if (index < 0) portfolio.projects.unshift(project);
      else portfolio.projects[index] = project;
      patch.projects = portfolio.projects;
    } else if (form.dataset.form === "category") {
      const existing = portfolio.categories.find((item) => item.id === form.dataset.id);
      const category = collectCategory(form, existing);
      const categorySlug = slugify(category.name);
      const duplicate = portfolio.categories.some((item) =>
        item.id !== category.id && item.parentId === category.parentId && slugify(item.name) === categorySlug,
      );
      if (!categorySlug || duplicate) {
        notify(!categorySlug ? "Use a category name containing at least one letter or number." : "A category with that name already exists here.");
        return;
      }
      try {
        await processCategoryImageUploads(form, category);
      } catch (error) {
        notify(error instanceof Error ? error.message : "The category media could not be processed.");
        return;
      }
      const index = portfolio.categories.findIndex((item) => item.id === category.id);
      if (index < 0) portfolio.categories.push(category);
      else portfolio.categories[index] = category;
      patch.categories = portfolio.categories;
    } else if (form.dataset.form === "profile-entry") {
      const tab = form.dataset.tab;
      if (tab !== "experience" && tab !== "education" && tab !== "hobbies" && tab !== "certifications") {
        notify("This profile entry type is not supported.");
        return;
      }
      try {
        if (tab === "experience") {
          const entry = await collectProfileEntry(form, "experience");
          if (!entry.role && !entry.organization) {
            notify("Add a role or organization before saving.");
            return;
          }
          const index = portfolio.settings.experience.findIndex((item) => item.id === entry.id);
          if (index < 0) portfolio.settings.experience.push(entry);
          else portfolio.settings.experience[index] = entry;
        } else if (tab === "education") {
          const entry = await collectProfileEntry(form, "education");
          if (!entry.institution && !entry.qualification) {
            notify("Add an institution or qualification before saving.");
            return;
          }
          const index = portfolio.settings.education.findIndex((item) => item.id === entry.id);
          if (index < 0) portfolio.settings.education.push(entry);
          else portfolio.settings.education[index] = entry;
        } else if (tab === "hobbies") {
          const entry = await collectProfileEntry(form, "hobbies");
          if (!entry.name) {
            notify("Add a hobby name before saving.");
            return;
          }
          const index = portfolio.settings.hobbies.findIndex((item) => item.id === entry.id);
          if (index < 0) portfolio.settings.hobbies.push(entry);
          else portfolio.settings.hobbies[index] = entry;
        } else {
          const entry = await collectProfileEntry(form, "certifications");
          if (!entry.name) {
            notify("Add a certification name before saving.");
            return;
          }
          const index = portfolio.settings.certifications.findIndex((item) => item.id === entry.id);
          if (index < 0) portfolio.settings.certifications.push(entry);
          else portfolio.settings.certifications[index] = entry;
        }
      } catch (error) {
        notify(error instanceof Error ? error.message : "The profile images could not be processed.");
        return;
      }
      if (tab === "experience") patch.settings = { experience: portfolio.settings.experience };
      else if (tab === "education") patch.settings = { education: portfolio.settings.education };
      else if (tab === "hobbies") patch.settings = { hobbies: portfolio.settings.hobbies };
      else patch.settings = { certifications: portfolio.settings.certifications };
    } else if (form.dataset.form === "skills") {
      const previousSettings = portfolio.settings;
      try {
        portfolio.settings = { ...portfolio.settings, ...collectSkillsContent(form) };
      } catch (error) {
        notify(error instanceof Error ? error.message : "The skills could not be saved.");
        return;
      }
      const validSkillIds = new Set(portfolio.settings.skillCatalog.map((skill) => skill.id));
      const retainKnownSkills = (skillIds: string[] | undefined): string[] =>
        (skillIds ?? []).filter((id) => validSkillIds.has(id));
      const projectsChanged = portfolio.projects.some((project) =>
        project.skillIds?.some((id) => !validSkillIds.has(id)),
      );
      const categoriesChanged = portfolio.categories.some((category) =>
        category.skillIds?.some((id) => !validSkillIds.has(id)),
      );
      if (projectsChanged) {
        portfolio.projects = portfolio.projects.map((project) => project.skillIds?.some((id) => !validSkillIds.has(id))
          ? { ...project, skillIds: retainKnownSkills(project.skillIds) }
          : project);
      }
      if (categoriesChanged) {
        portfolio.categories = portfolio.categories.map((category) => category.skillIds?.some((id) => !validSkillIds.has(id))
          ? { ...category, skillIds: retainKnownSkills(category.skillIds) }
          : category);
      }
      portfolio.settings.experience = portfolio.settings.experience.map((item) =>
        item.skillIds?.some((id) => !validSkillIds.has(id)) ? { ...item, skillIds: retainKnownSkills(item.skillIds) } : item,
      );
      portfolio.settings.education = portfolio.settings.education.map((item) =>
        item.skillIds?.some((id) => !validSkillIds.has(id)) ? { ...item, skillIds: retainKnownSkills(item.skillIds) } : item,
      );
      portfolio.settings.certifications = portfolio.settings.certifications.map((item) =>
        item.skillIds?.some((id) => !validSkillIds.has(id)) ? { ...item, skillIds: retainKnownSkills(item.skillIds) } : item,
      );
      patch.settings = changedSettings(previousSettings, portfolio.settings);
      if (projectsChanged) patch.projects = portfolio.projects;
      if (categoriesChanged) patch.categories = portfolio.categories;
    } else if (form.dataset.form === "languages") {
      const previousSettings = portfolio.settings;
      try {
        portfolio.settings = { ...portfolio.settings, ...collectLanguagesContent(form) };
      } catch (error) {
        notify(error instanceof Error ? error.message : "The languages could not be saved.");
        return;
      }
      patch.settings = changedSettings(previousSettings, portfolio.settings);
    } else if (form.dataset.form === "settings") {
      const settingsPatch = await saveSettingsFormValues(form);
      if (settingsPatch === null) return;
      patch.settings = settingsPatch;
    } else if (form.dataset.form === "project-template") {
      const existing = portfolio.projectTemplates.find((item) => item.id === form.dataset.id);
      try {
        const imageInputs = [...form.querySelectorAll<HTMLInputElement>('[name="templateBlockFile"]')];
        for (const input of imageInputs) {
          const file = input.files?.[0];
          if (!file) continue;
          const value = input.closest<HTMLElement>(".proof-block")?.querySelector<HTMLInputElement>('[name="templateBlockValue"]');
          if (!value) throw new Error("A template image is missing its content field.");
          value.value = await compressImageFile(file);
        }
      } catch (error) {
        notify(error instanceof Error ? error.message : "The template image could not be processed.");
        return;
      }
      const template = collectProjectTemplate(form, existing);
      if (!template.name) {
        notify("Give this template a name before saving.");
        return;
      }
      if (existing) portfolio.projectTemplates = portfolio.projectTemplates.map((item) => item.id === existing.id ? template : item);
      else portfolio.projectTemplates.push(template);
      patch.projectTemplates = portfolio.projectTemplates;
    }
    closeModal();
    const refreshContent = form.dataset.form !== "settings";
    if (form.dataset.form === "settings") updateEditorHeader();
    persist(refreshContent, patch);
  }

  // reconnect input handlers after the editor rerenders
  function bindRenderedInputs(): void {
    const search = app.querySelector<HTMLInputElement>("#project-search");
    search?.addEventListener("input", () => {
      const position = search.selectionStart;
      query = search.value;
      render();
      const next = app.querySelector<HTMLInputElement>("#project-search");
      next?.focus();
      next?.setSelectionRange(position, position);
    });
    app.querySelectorAll<HTMLFormElement>("form").forEach(syncConditionalSettings);
    const settingsForm = app.querySelector<HTMLFormElement>('[data-form="settings"]');
    if (settingsForm) bindSettingsPreview(settingsForm, portfolio);
  }

  app.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const menuToggle = target.closest<HTMLButtonElement>(".mobile-editor-menu-toggle");
    const mobileMenu = app.querySelector<HTMLElement>("#mobile-editor-menu");
    if (menuToggle && mobileMenu) {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close editor menu" : "Open editor menu");
      return;
    }
    if (!target.closest(".mobile-editor-menu-wrap") && mobileMenu && !mobileMenu.hidden) {
      mobileMenu.hidden = true;
      app.querySelector<HTMLButtonElement>(".mobile-editor-menu-toggle")
        ?.setAttribute("aria-expanded", "false");
      app.querySelector<HTMLButtonElement>(".mobile-editor-menu-toggle")
        ?.setAttribute("aria-label", "Open editor menu");
    }
    const layoutTemplate = target.closest<HTMLButtonElement>("[data-layout-template]");
    if (layoutTemplate?.dataset.layoutTemplate) {
      const form = layoutTemplate.closest<HTMLFormElement>("form");
      if (form) applyLayoutTemplate(form, layoutTemplate.dataset.layoutTemplate);
      return;
    }
    if (!target.closest(".category-row-actions")) {
      app.querySelectorAll<HTMLElement>(".category-actions-menu").forEach((menu) => { menu.hidden = true; });
      app.querySelectorAll<HTMLButtonElement>(".category-menu-trigger").forEach((button) => button.setAttribute("aria-expanded", "false"));
    }
    if (!target.closest(".project-cover")) {
      app.querySelectorAll<HTMLElement>(".project-actions-menu").forEach((menu) => { menu.hidden = true; });
      app.querySelectorAll<HTMLButtonElement>(".card-menu").forEach((button) => button.setAttribute("aria-expanded", "false"));
    }
    const previewToggle = target.closest<HTMLButtonElement>('[data-action="toggle-preview"]');
    if (previewToggle) {
      const settingsForm = app.querySelector<HTMLFormElement>('[data-form="settings"]');
      const preview = settingsForm?.querySelector<HTMLElement>(".preview-card");
      const open = preview?.classList.contains("hidden") ?? true;
      preview?.classList.toggle("hidden", !open);
      settingsForm?.classList.toggle("preview-open", open);
      previewPreference = open;
      if (!open && previewFullWidth) {
        previewFullWidth = false;
        settingsForm?.classList.remove("preview-fullwidth");
        const widthToggle = settingsForm?.querySelector<HTMLButtonElement>('[data-action="toggle-preview-width"]');
        widthToggle?.setAttribute("aria-pressed", "false");
        widthToggle?.setAttribute("aria-label", "Expand preview to full width");
        if (widthToggle) widthToggle.textContent = "Full";
      }
      previewToggle.setAttribute("aria-expanded", String(open));
      previewToggle.setAttribute("aria-label", open ? "Hide live preview" : "Show live preview");
      previewToggle.textContent = open ? "Hide Preview" : "Side Preview";
      return;
    }
    const previewWidthToggle = target.closest<HTMLButtonElement>('[data-action="toggle-preview-width"]');
    if (previewWidthToggle) {
      const settingsForm = app.querySelector<HTMLFormElement>('[data-form="settings"]');
      const preview = settingsForm?.querySelector<HTMLElement>(".preview-card");
      const open = preview?.classList.contains("hidden") ?? true;
      if (open) {
        preview?.classList.remove("hidden");
        settingsForm?.classList.add("preview-open");
        previewPreference = true;
      }
      previewFullWidth = !previewFullWidth;
      settingsForm?.classList.toggle("preview-fullwidth", previewFullWidth);
      previewWidthToggle.setAttribute("aria-pressed", String(previewFullWidth));
      previewWidthToggle.setAttribute("aria-label", previewFullWidth ? "Return to settings and sidebar preview" : "Expand preview to full width");
      previewWidthToggle.textContent = previewFullWidth ? "Side Preview" : "Full Preview";
      const previewToggle = settingsForm?.querySelector<HTMLButtonElement>('[data-action="toggle-preview"]');
      if (previewToggle) {
        previewToggle.setAttribute("aria-expanded", "true");
        previewToggle.setAttribute("aria-label", "Hide live preview");
        previewToggle.textContent = "Hide preview";
      }
      return;
    }
    const clearImage = target.closest<HTMLButtonElement>('[data-action="clear-setting-image"]');
    if (clearImage) {
      const form = clearImage.closest<HTMLFormElement>("form");
      const field = clearImage.dataset.field;
      if (!field) return;
      const stored = form?.querySelector<HTMLInputElement>(`[name="${field}Stored"]`);
      const removed = form?.querySelector<HTMLInputElement>(`[name="remove${field[0]?.toUpperCase()}${field.slice(1)}"]`);
      const fileInput = form?.querySelector<HTMLInputElement>(`[name="${field}File"]`);
      if (stored && removed && fileInput) {
        stored.value = "";
        removed.checked = true;
        fileInput.value = "";
        clearImage.classList.add("hidden");
        if (field === "profilePicture") {
          const container = form?.querySelector<HTMLElement>("[data-profile-picture-preview-container]");
          if (container) {
            const image = container.querySelector<HTMLImageElement>("[data-profile-picture-preview]");
            const previousUrl = image ? imagePositionPreviews.get(image) : undefined;
            if (previousUrl) URL.revokeObjectURL(previousUrl);
            const empty = document.createElement("p");
            empty.className = "[margin:0] [color:var(--muted)] [font-size:10px]";
            empty.textContent = "No profile picture uploaded.";
            container.replaceChildren(empty);
          }
        }
        form?.dispatchEvent(new Event("input", { bubbles: true }));
      }
      return;
    }
    const tab = target.closest<HTMLButtonElement>(".tabs button[data-tab], .mobile-editor-menu-tabs button[data-tab]");
    if (tab) {
      const selectedFromMobileMenu = Boolean(tab.closest(".mobile-editor-menu-tabs"));
      activeTab = tab.dataset.tab as EditorTab;
      query = "";
      render();
      if (selectedFromMobileMenu) app.querySelector<HTMLButtonElement>(".mobile-editor-menu-toggle")?.focus();
      return;
    }
    const theme = target.closest<HTMLButtonElement>("[data-theme]");
    if (theme) {
      portfolio.settings.theme = theme.dataset.theme as Settings["theme"];
      updateThemeChoice(portfolio.settings.theme);
      return;
    }
    const layout = target.closest<HTMLButtonElement>("[data-layout]");
    if (layout && layout.dataset.layout) {
      updateLayoutChoice(layout.dataset.layout as Settings["homepageLayout"]);
      return;
    }
    const homepageAboutLayout = target.closest<HTMLButtonElement>("[data-homepage-about-layout]");
    if (homepageAboutLayout?.dataset.homepageAboutLayout) {
      updateAboutLayoutChoice("homepageAboutLayout", homepageAboutLayout.dataset.homepageAboutLayout as Settings["homepageAboutLayout"]);
      return;
    }
    const aboutPageLayout = target.closest<HTMLButtonElement>("[data-about-page-layout]");
    if (aboutPageLayout?.dataset.aboutPageLayout) {
      updateAboutLayoutChoice("aboutPageLayout", aboutPageLayout.dataset.aboutPageLayout as Settings["aboutPageLayout"]);
      return;
    }
    const addBlock = target.closest<HTMLButtonElement>("[data-add-block]");
    if (addBlock) {
      const container = app.querySelector<HTMLDivElement>(".proof-blocks");
      if (container) addProofBlock(container, addBlock.dataset.addBlock as ProofBlock["type"]);
      return;
    }
    const addTemplateBlock = target.closest<HTMLButtonElement>("[data-template-add-block]");
    if (addTemplateBlock) {
      const container = app.querySelector<HTMLDivElement>(".template-proof-blocks");
      if (container && addTemplateBlock.dataset.templateAddBlock) {
        addProjectTemplateBlock(container, addTemplateBlock.dataset.templateAddBlock as ProofBlock["type"]);
      }
      return;
    }
    const removeTemplateBlock = target.closest<HTMLButtonElement>("[data-remove-template-block]");
    if (removeTemplateBlock) {
      removeTemplateBlock.closest("[data-template-block]")?.remove();
      return;
    }
    const action = target.closest<HTMLElement>("[data-action]");
    if (action && (!action.classList.contains("modal-backdrop") || target === action)) {
      void handleAction(action.dataset.action!, action).catch((error: unknown) => {
        notify(error instanceof Error ? error.message : "The editor action could not be completed.");
      });
    }
  });
  app.addEventListener("dragstart", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const item = target.closest<HTMLLIElement>(".home-section-order li[data-section-id]");
    if (!item) return;
    draggedSectionId = item.dataset.sectionId ?? null;
    if (draggedSectionId) event.dataTransfer?.setData("text/plain", draggedSectionId);
  });
  app.addEventListener("dragover", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.closest(".home-section-order li[data-section-id]")) return;
    event.preventDefault();
  });
  app.addEventListener("drop", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const targetItem = target.closest<HTMLLIElement>(".home-section-order li[data-section-id]");
    const list = targetItem?.parentElement;
    const form = targetItem?.closest<HTMLFormElement>("form");
    const sourceId = event.dataTransfer?.getData("text/plain") || draggedSectionId;
    const sourceItem = list && sourceId
      ? [...list.querySelectorAll<HTMLLIElement>("li[data-section-id]")].find((item) => item.dataset.sectionId === sourceId)
      : undefined;
    if (!targetItem || !list || !(list instanceof HTMLOListElement) || !form || !sourceItem || sourceItem === targetItem) return;
    event.preventDefault();
    const items = [...list.querySelectorAll<HTMLLIElement>("li[data-section-id]")];
    const sourceIndex = items.indexOf(sourceItem);
    const targetIndex = items.indexOf(targetItem);
    if (sourceIndex < targetIndex) list.insertBefore(sourceItem, targetItem.nextSibling);
    else list.insertBefore(sourceItem, targetItem);
    updateHomeSectionOrder(form, list);
    draggedSectionId = null;
  });
  app.addEventListener("dragend", () => { draggedSectionId = null; });
  app.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.type === "file" && target.dataset.field === "evidenceFiles") {
      const form = target.closest<HTMLFormElement>("form");
      if (form?.dataset.tab === "hobbies") renderHobbyUploadPreviews(form, target);
      return;
    }
    if (target instanceof HTMLInputElement && target.name === "useCustomPopupCoverHeight") {
      const height = target.closest("form")?.querySelector<HTMLInputElement>('[name="popupCoverHeight"]');
      if (height) height.disabled = !target.checked;
      return;
    }
    if (target instanceof HTMLSelectElement && target.name.endsWith("-fit")) {
      const image = target.closest(".proof-image-control")?.querySelector<HTMLImageElement>("[data-proof-image-preview]");
      if (image) image.style.objectFit = target.value;
    }
  });
  app.addEventListener("input", (event) => {
    const form = event.target instanceof HTMLElement ? event.target.closest<HTMLFormElement>("form") : null;
    if (form) syncConditionalSettings(form);
  });
  app.addEventListener("change", (event) => {
    const form = event.target instanceof HTMLElement ? event.target.closest<HTMLFormElement>("form") : null;
    if (form) syncConditionalSettings(form);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (app.querySelector("#modal-root")?.childElementCount) closeModal();
      app.querySelectorAll<HTMLElement>(".category-actions-menu, .project-actions-menu").forEach((menu) => { menu.hidden = true; });
      app.querySelectorAll<HTMLButtonElement>(".category-menu-trigger, .card-menu").forEach((button) => button.setAttribute("aria-expanded", "false"));
      return;
    }
    if (!(event.target instanceof HTMLElement)) return;
    if (!["Enter", " "].includes(event.key)) return;
    const card = event.target.closest<HTMLElement>('[data-action="edit-project"][role="button"]');
    if (!card || event.target !== card) return;
    event.preventDefault();
    void handleAction("edit-project", card).catch((error: unknown) => {
      notify(error instanceof Error ? error.message : "The project could not be opened.");
    });
  });
  app.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== "file") return;
    const form = target.closest<HTMLFormElement>("form");
    const field = target.name.replace(/File$/, "");
    const removed = form?.querySelector<HTMLInputElement>(`[name="remove${field[0]?.toUpperCase()}${field.slice(1)}"]`);
    if (target.files?.length && removed) {
      removed.checked = false;
      form?.querySelector<HTMLButtonElement>(`[data-field="${field}"]`)?.classList.remove("hidden");
      form?.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  window.addEventListener("resize", () => {
    if (activeTab !== "settings" || previewPreference !== null) return;
    const open = window.matchMedia("(min-width: 1100px)").matches;
    const form = app.querySelector<HTMLFormElement>('[data-form="settings"]');
    const preview = form?.querySelector<HTMLElement>(".preview-card");
    const toggle = form?.querySelector<HTMLButtonElement>('[data-action="toggle-preview"]');
    preview?.classList.toggle("hidden", !open);
    form?.classList.toggle("preview-open", open);
    toggle?.setAttribute("aria-expanded", String(open));
    toggle?.setAttribute("aria-label", open ? "Hide live preview" : "Show live preview");
    if (toggle) toggle.textContent = open ? "Hide Preview" : "Side Preview";
  });
  app.addEventListener("submit", (event) => void handleSubmit(event));
  window.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const menu = app.querySelector<HTMLElement>("#mobile-editor-menu");
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    const toggle = app.querySelector<HTMLButtonElement>(".mobile-editor-menu-toggle");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "Open editor menu");
    toggle?.focus();
  });
  render();
}
