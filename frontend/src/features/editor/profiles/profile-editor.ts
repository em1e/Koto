import { newId, type Certification, type Education, type Experience, type Hobby, type Portfolio } from "../../../domain/portfolio";
import { escapeHtml } from "../../../shared/html";
import { compressImageFile, youtubeEmbedUrl } from "../../../shared/media";
import { renderSkillPicker } from "../../../shared/skill-picker";
import * as buttonStyles from "../../../shared/styles/buttons";
import * as editorStyles from "../../../shared/styles/editor";
import * as formStyles from "../../../shared/styles/forms";

type ProfileTab = "experience" | "education" | "hobbies" | "certifications";
type ProfileEntry = Experience | Education | Hobby | Certification;

const pageCopy: Record<ProfileTab, { title: string; description: string; addLabel: string; empty: string }> = {
  experience: {
    title: "Job experience",
    description: "Add roles, connect them to categories, and choose what appears on your portfolio.",
    addLabel: "Add experience",
    empty: "No roles yet. Add one whenever you’re ready.",
  },
  education: {
    title: "Education",
    description: "Add schools, courses, and other learning experiences.",
    addLabel: "Add education",
    empty: "No education entries yet.",
  },
  hobbies: {
    title: "Hobbies",
    description: "Share interests and activities you enjoy outside your work.",
    addLabel: "Add hobby",
    empty: "No hobbies added yet.",
  },
  certifications: {
    title: "Certifications",
    description: "Add credentials and connect them to related categories.",
    addLabel: "Add certification",
    empty: "No certifications added yet.",
  },
};

export function renderProfileTab(tab: ProfileTab, portfolio: Portfolio): string {
  const { title, description, addLabel, empty } = pageCopy[tab];
  const entries = tab === "experience"
    ? [...portfolio.settings.experience].sort((a, b) => (b.startDate || b.endDate).localeCompare(a.startDate || a.endDate)).map((item) => renderProfileCard(tab, item, item.role, item.organization, item.description, item.evidenceImages, [item.startDate, item.endDate].filter(Boolean).join(" – "))).join("")
    : tab === "education"
      ? [...portfolio.settings.education].sort((a, b) => (b.startDate || b.endDate).localeCompare(a.startDate || a.endDate)).map((item) => renderProfileCard(tab, item, item.qualification || item.institution, item.institution, item.description, item.evidenceImages, [item.startDate, item.endDate].filter(Boolean).join(" – "))).join("")
      : tab === "hobbies"
      ? portfolio.settings.hobbies.map((item) => {
        const bannerImage = item.images[item.bannerImageIndex ?? 0] ?? item.images[0];
        return renderProfileCard(tab, item, item.name, "", item.description, bannerImage ? [bannerImage] : [], "");
      }).join("")
        : [...portfolio.settings.certifications].sort((a, b) => b.date.localeCompare(a.date)).map((item) => renderProfileCard(tab, item, item.name, item.issuer, item.description, item.evidenceImages, item.date)).join("");

  return `
    <section class="${editorStyles.tabPageClasses}">
      <div class="${editorStyles.pageHeadingClasses}">
        <div>
          <h1>${title}</h1>
          <p>${description}</p>
        </div>
        <button type="button" class="${buttonStyles.primaryButtonClasses}" data-action="add-${tab}-entry">
          <span class="plus [color:#f1b5a2] [font-size:19px] [font-weight:400] [line-height:0]">+</span> ${addLabel}
        </button>
      </div>
      <div class="profile-entry-list [display:grid] [grid-template-columns:repeat(auto-fill,_minmax(min(100%,_260px),_1fr))] [gap:14px]">
        ${entries || `<p class="profile-entry-empty [margin:0] [padding:20px] [border:1px_dashed_var(--line)] [border-radius:9px] [color:var(--muted)] [font-size:11px]">${empty}</p>`}
      </div>
    </section>
  `;
}

function renderProfileCard(
  tab: ProfileTab,
  item: ProfileEntry,
  title: string,
  secondary: string,
  description: string,
  images: string[],
  dates: string,
): string {
  const image = images[0] ?? "";
  const imagePanel = image
    ? `<img class="[width:100%] [height:150px] [object-fit:cover]" src="${escapeHtml(image)}" alt="" />`
    : `<div class="[height:150px] [background:#eeeae6]" aria-hidden="true"></div>`;
  const detail = description
    ? `<p class="[overflow:hidden] [margin:8px_0_0] [color:#858078] [font-size:10px] [line-height:1.55] [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical]">${escapeHtml(description)}</p>`
    : "";
  return `
    <article class="profile-gallery-card [min-height:100%] [display:flex] [flex-direction:column] [overflow:hidden] [border:1px_solid_var(--line)] [border-radius:10px] [background:#fff]" data-id="${escapeHtml(item.id)}">
      ${imagePanel}
      <div class="[display:flex] [flex:1] [flex-direction:column] [padding:13px]">
        ${dates ? `<p class="[margin:0_0_6px] [color:#8e887f] [font-size:9px]">${escapeHtml(dates)}</p>` : ""}
        <h2 class="[margin:0] [font-family:var(--serif)] [font-size:18px] [font-weight:500]">${escapeHtml(title || (tab === "experience" ? "Untitled role" : tab === "education" ? "Untitled education" : "Untitled hobby"))}</h2>
        ${secondary ? `<p class="[margin:4px_0_0] [color:#898279] [font-size:10px]">${escapeHtml(secondary)}</p>` : ""}
        ${detail}
        <div class="[display:flex] [justify-content:end] [gap:8px] [margin-top:auto] [padding-top:12px]">
          <button type="button" class="${buttonStyles.quietButtonClasses}" data-action="edit-profile-entry" data-tab="${tab}" data-id="${escapeHtml(item.id)}">Edit</button>
          <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="delete-profile-entry" data-tab="${tab}" data-id="${escapeHtml(item.id)}">Remove</button>
        </div>
      </div>
    </article>
  `;
}

export function createProfileEntry(tab: "experience"): Experience;
export function createProfileEntry(tab: "education"): Education;
export function createProfileEntry(tab: "hobbies"): Hobby;
export function createProfileEntry(tab: "certifications"): Certification;
export function createProfileEntry(tab: ProfileTab): ProfileEntry;
export function createProfileEntry(tab: ProfileTab): ProfileEntry {
  if (tab === "experience") {
    return {
      id: newId(),
      role: "",
      organization: "",
      location: "",
      categoryIds: [],
      startDate: "",
      endDate: "",
      description: "",
      evidenceImages: [],
    };
  }
  if (tab === "education") {
    return {
      id: newId(),
      institution: "",
      qualification: "",
      location: "",
      startDate: "",
      endDate: "",
      description: "",
      evidenceImages: [],
    };
  }
  if (tab === "hobbies") return { id: newId(), name: "", description: "", images: [], videos: [] };
  return { id: newId(), name: "", issuer: "", date: "", description: "", categoryIds: [], evidenceImages: [] };
}

export function renderProfileEntryModal(tab: "experience", portfolio: Portfolio, existing?: Experience): string;
export function renderProfileEntryModal(tab: "education", portfolio: Portfolio, existing?: Education): string;
export function renderProfileEntryModal(tab: "hobbies", portfolio: Portfolio, existing?: Hobby): string;
export function renderProfileEntryModal(tab: "certifications", portfolio: Portfolio, existing?: Certification): string;
export function renderProfileEntryModal(tab: ProfileTab, portfolio: Portfolio, existing?: ProfileEntry): string {
  const item = existing ?? createProfileEntry(tab);
  const contents = tab === "experience"
    ? renderExperienceForm("role" in item ? item : createProfileEntry("experience"), portfolio)
    : tab === "education"
      ? renderEducationForm("institution" in item ? item : createProfileEntry("education"), portfolio)
      : tab === "hobbies"
        ? renderHobbyForm("images" in item ? item : createProfileEntry("hobbies"))
        : renderCertificationForm("issuer" in item ? item : createProfileEntry("certifications"), portfolio);
  const label = existing ? "Save changes" : "Add entry";
  return `
    <div class="modal-backdrop [position:fixed] [z-index:10] [inset:0] [display:grid] [place-items:center] [padding:24px] [background:#28231f88] [backdrop-filter:blur(3px)] max-[520px]:[align-items:end] max-[520px]:[padding:0]" data-action="close-modal">
      <section class="modal ${formStyles.projectModalClasses} [max-height:90vh] [padding:26px] [background:#fff] [box-shadow:0_20px_70px_#211b1760] max-[520px]:[max-height:94vh] max-[520px]:[border-radius:14px_14px_0_0]" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
        <button type="button" class="[position:absolute] [top:14px] [right:14px] [width:31px] [height:31px] [border:1px_solid_#eee8e2] [border-radius:50%] [background:white] [color:#766f67] [font-size:20px] [cursor:pointer]" data-action="close-modal" aria-label="Close">×</button>
        <div class="[color:#9a7668] [font-size:9px] [font-weight:600] [letter-spacing:1px] [text-transform:uppercase]">${tab === "experience" ? "WORK HISTORY" : tab === "education" ? "LEARNING" : tab === "hobbies" ? "OUTSIDE OF WORK" : "CREDENTIALS"}</div>
        <h2 id="profile-modal-title" class="[margin:8px_42px_20px_0] [font-family:var(--serif)] [font-size:29px] [font-weight:500]">${existing ? "Edit" : "Add"} ${tab === "experience" ? "experience" : tab === "education" ? "education" : tab === "hobbies" ? "hobby" : "certification"}</h2>
        <form data-form="profile-entry" data-tab="${tab}" data-id="${escapeHtml(item.id)}" class="[display:grid] [gap:12px]">
          ${contents}
          <div class="[display:flex] [justify-content:end] [gap:8px] [margin-top:8px]">
            <button type="button" class="${buttonStyles.quietButtonClasses}" data-action="close-modal">Cancel</button>
            <button type="submit" class="${buttonStyles.primaryButtonClasses}">${label}</button>
          </div>
        </form>
      </section>
    </div>
  `;
}

export function collectProfileEntry(form: HTMLFormElement, tab: "experience"): Promise<Experience>;
export function collectProfileEntry(form: HTMLFormElement, tab: "education"): Promise<Education>;
export function collectProfileEntry(form: HTMLFormElement, tab: "hobbies"): Promise<Hobby>;
export function collectProfileEntry(form: HTMLFormElement, tab: "certifications"): Promise<Certification>;
export async function collectProfileEntry(form: HTMLFormElement, tab: ProfileTab): Promise<ProfileEntry> {
  const images = await collectImages(form);
  const id = form.dataset.id ?? newId();
  if (tab === "experience") {
    return {
      id,
      role: valueOf(form, "role"),
      organization: valueOf(form, "organization"),
      location: valueOf(form, "location"),
      categoryIds: [...form.querySelectorAll<HTMLInputElement>('[data-field="categoryIds"]:checked')].map((input) => input.value),
      startDate: valueOf(form, "startDate", false),
      endDate: valueOf(form, "endDate", false),
      description: valueOf(form, "description", false),
      evidenceImages: images,
      skillIds: [...form.querySelectorAll<HTMLInputElement>('input[name="skillIds"]:checked')].map((input) => input.value),
    };
  }
  if (tab === "education") {
    return {
      id,
      institution: valueOf(form, "institution"),
      qualification: valueOf(form, "qualification"),
      location: valueOf(form, "location"),
      startDate: valueOf(form, "startDate", false),
      endDate: valueOf(form, "endDate", false),
      description: valueOf(form, "description", false),
      evidenceImages: images,
      skillIds: [...form.querySelectorAll<HTMLInputElement>('input[name="skillIds"]:checked')].map((input) => input.value),
    };
  }
  if (tab === "hobbies") return {
    id,
    name: valueOf(form, "name"),
    description: valueOf(form, "description"),
    images,
    ...(images.length ? { bannerImageIndex: getHobbyBannerImageIndex(form, images) } : {}),
    videos: [...new Set(valueOf(form, "videos").split(/\r?\n/).map((url) => url.trim()).filter(Boolean))].map((url) => {
      if (!youtubeEmbedUrl(url)) throw new Error("Hobby videos must be valid YouTube links.");
      return url;
    }),
  };
  return {
    id,
    name: valueOf(form, "name"),
    issuer: valueOf(form, "issuer"),
    date: valueOf(form, "date", false),
    description: valueOf(form, "description", false),
    categoryIds: [...form.querySelectorAll<HTMLInputElement>('[data-field="categoryIds"]:checked')].map((input) => input.value),
    evidenceImages: images,
    skillIds: [...form.querySelectorAll<HTMLInputElement>('input[name="skillIds"]:checked')].map((input) => input.value),
    evidenceUrl: validateEvidenceUrl(valueOf(form, "evidenceUrl")),
  };
}

async function collectImages(form: HTMLFormElement): Promise<string[]> {
  const savedImages = [...form.querySelectorAll<HTMLImageElement>(".saved-profile-images img")]
    .map((image) => image.getAttribute("src") ?? "")
    .filter(Boolean);
  const files = [...(form.querySelector<HTMLInputElement>('[data-field="evidenceFiles"]')?.files ?? [])];
  for (const file of files) savedImages.push(await compressImageFile(file));
  return savedImages;
}

function valueOf(form: HTMLFormElement, field: string, trim = true): string {
  const element = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[data-field="${field}"]`);
  const value = element?.value ?? "";
  return trim ? value.trim() : value;
}

function renderExperienceForm(item: Experience, portfolio: Portfolio): string {
  return `
    <div class="form-grid [display:grid] [grid-template-columns:1fr_1fr] [gap:12px] max-[560px]:[grid-template-columns:1fr]">
      ${profileInput("Role", "role", item.role, "Designer")}
      ${profileInput("Organization", "organization", item.organization, "Studio or company")}
      ${profileInput("Location", "location", item.location, "City / Remote")}
      ${profileInput("Start date", "startDate", item.startDate, "", "date")}
      ${profileInput("End date", "endDate", item.endDate, "", "date")}
    </div>
    <label>What you did<textarea data-field="description" rows="3" placeholder="A few details about this role">${escapeHtml(item.description)}</textarea></label>
    ${renderCategoryPicker(portfolio, item.categoryIds)}
    ${renderSkillPicker(portfolio.settings.skillCatalog, item.skillIds ?? [])}
    ${renderSavedImages(item.evidenceImages, "experience evidence")}
    ${imageUpload("Evidence photos")}
  `;
}

function renderEducationForm(item: Education, portfolio: Portfolio): string {
  return `
    <div class="form-grid [display:grid] [grid-template-columns:1fr_1fr] [gap:12px] max-[560px]:[grid-template-columns:1fr]">
      ${profileInput("School or institution", "institution", item.institution, "University or course provider")}
      ${profileInput("Qualification or program", "qualification", item.qualification, "Degree, course, or program")}
      ${profileInput("Location", "location", item.location, "City / Remote")}
      ${profileInput("Start date", "startDate", item.startDate, "", "date")}
      ${profileInput("End date", "endDate", item.endDate, "", "date")}
    </div>
    <label>Details<textarea data-field="description" rows="3" placeholder="Focus, achievements, or other details">${escapeHtml(item.description)}</textarea></label>
    ${renderSkillPicker(portfolio.settings.skillCatalog, item.skillIds ?? [])}
    ${renderSavedImages(item.evidenceImages, "education evidence")}
    ${imageUpload("Evidence photos")}
  `;
}

function renderHobbyForm(item: Hobby): string {
  return `
    ${profileInput("Name", "name", item.name, "Gardening", "text", true)}
    <label>Description <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400]">optional</span><textarea data-field="description" rows="3" placeholder="What you enjoy about it">${escapeHtml(item.description)}</textarea></label>
    ${renderHobbyImages(item.images, item.bannerImageIndex)}
    ${imageUpload("Images (optional)")}
    <label>YouTube videos <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400]">one link per line</span><textarea data-field="videos" rows="3" placeholder="https://youtu.be/...">${escapeHtml((item.videos ?? []).join("\n"))}</textarea></label>
  `;
}

function renderHobbyImages(images: string[], bannerImageIndex?: number): string {
  const selectedIndex = Number.isInteger(bannerImageIndex) && (bannerImageIndex ?? -1) >= 0 && (bannerImageIndex ?? -1) < images.length
    ? bannerImageIndex
    : 0;
  return `
    <fieldset class="[display:grid] [gap:8px] [margin:0] [padding:0] [border:0]">
      <legend class="[margin-bottom:2px] [color:#625c55] [font-size:10px] [font-weight:600]">Choose the card banner image</legend>
      <div class="saved-profile-images [display:flex] [flex-wrap:wrap] [gap:8px]" aria-label="Saved hobby images">
        ${images.map((src, index) => `
          <div class="existing-media-item [position:relative] [width:80px]">
            <label class="[position:relative] [display:grid] [gap:4px] [padding:3px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff] [cursor:pointer] [&:has(input:checked)]:[border-color:var(--accent)] [&:has(input:checked)]:[box-shadow:0_0_0_2px_color-mix(in_srgb,_var(--accent)_15%,_transparent)] [&:focus-within]:[outline:2px_solid_var(--accent)] [&:focus-within]:[outline-offset:2px]">
              <input class="[position:absolute] [width:1px] [height:1px] [opacity:0]" type="radio" name="bannerImage" value="${escapeHtml(src)}" ${index === selectedIndex ? "checked" : ""} />
              <img class="[display:block] [width:80px] [height:64px] [border-radius:6px] [object-fit:cover]" src="${escapeHtml(src)}" alt="Use image ${index + 1} as the card banner" />
              <span class="[color:#625c55] [font-size:9px] [text-align:center]">Image ${index + 1}</span>
            </label>
            <button type="button" class="[position:absolute] [top:3px] [right:3px] [width:22px] [height:22px] [border:0] [border-radius:50%] [background:#302d29cc] [color:white] [cursor:pointer]" data-action="remove-existing-image" aria-label="Remove image ${index + 1}">×</button>
          </div>
        `).join("")}
      </div>
      <div class="[display:flex] [flex-wrap:wrap] [gap:8px]" data-hobby-upload-previews aria-label="New hobby image previews"></div>
      ${images.length ? "" : `<span class="[color:var(--muted)] [font-size:9px]">Upload images below to choose a card banner.</span>`}
    </fieldset>
  `;
}

function getHobbyBannerImageIndex(form: HTMLFormElement, images: string[]): number {
  const selected = form.querySelector<HTMLInputElement>('[name="bannerImage"]:checked')?.value ?? "";
  if (selected.startsWith("upload:")) {
    const uploadIndex = Number(selected.slice("upload:".length));
    const savedImageCount = form.querySelectorAll(".saved-profile-images img").length;
    const index = savedImageCount + uploadIndex;
    if (Number.isInteger(uploadIndex) && uploadIndex >= 0 && index < images.length) return index;
  } else {
    const index = images.indexOf(selected);
    if (index >= 0) return index;
  }
  return 0;
}

function renderCertificationForm(item: Certification, portfolio: Portfolio): string {
  return `
    <div class="form-grid [display:grid] [grid-template-columns:1fr_1fr] [gap:12px] max-[560px]:[grid-template-columns:1fr]">
      ${profileInput("Certification name", "name", item.name, "Certificate or qualification", "text", true)}
      ${profileInput("Issuing organization", "issuer", item.issuer, "Organization")}
      ${profileInput("Date awarded", "date", item.date, "", "date")}
    </div>
    <label>Description<textarea data-field="description" rows="3" placeholder="What this certification covers">${escapeHtml(item.description)}</textarea></label>
    ${renderCategoryPicker(portfolio, item.categoryIds)}
    ${renderSkillPicker(portfolio.settings.skillCatalog, item.skillIds ?? [])}
    ${renderSavedImages(item.evidenceImages, "certification evidence")}
    ${imageUpload("Certificate image or evidence (optional)")}
    <label>Evidence link <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400]">optional</span><input data-field="evidenceUrl" type="url" value="${escapeHtml(item.evidenceUrl ?? "")}" placeholder="https://example.com/certificate" /></label>
  `;
}

function validateEvidenceUrl(value: string): string {
  if (!value) return "";
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Enter a valid certification evidence URL.");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error("Certification evidence links must use http or https.");
  }
  return url.toString();
}

function renderCategoryPicker(portfolio: Portfolio, selectedIds: string[]): string {
  const roots = portfolio.categories.filter((category) => !category.parentId);
  return `
    <fieldset class="[display:grid] [gap:8px] [margin:0] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px]">
      <legend class="[px:4px] [font-size:10px] [font-weight:600]">Categories</legend>
      ${roots.length ? roots.map((root) => {
        const children = portfolio.categories.filter((category) => category.parentId === root.id);
        return `
          <div class="[display:grid] [gap:6px] [padding:9px] [border:1px_solid_var(--line)] [border-radius:7px]">
            ${categoryCheckbox(root.id, root.name, selectedIds)}
            ${children.map((child) => `<div class="[padding-left:17px]">${categoryCheckbox(child.id, child.name, selectedIds)}</div>`).join("")}
          </div>
        `;
      }).join("") : `<span class="[color:var(--muted)] [font-size:10px]">Create categories to connect this experience.</span>`}
    </fieldset>
  `;
}

function categoryCheckbox(id: string, name: string, selectedIds: string[]): string {
  return `<label class="checkbox-setting [display:flex] [align-items:center] [gap:8px] [font-size:10px]"><input data-field="categoryIds" type="checkbox" value="${escapeHtml(id)}" ${selectedIds.includes(id) ? "checked" : ""} />${escapeHtml(name)}</label>`;
}

function renderSavedImages(images: string[], label: string): string {
  if (!images.length) return "";
  return `<div class="saved-profile-images [display:flex] [flex-wrap:wrap] [gap:8px]" aria-label="Saved ${label}">
    ${images.map((src, index) => `
      <div class="existing-media-item [position:relative] [width:80px]">
        <img class="[width:80px] [height:64px] [border-radius:6px] [object-fit:cover]" src="${escapeHtml(src)}" alt="" />
        <button type="button" class="[position:absolute] [top:3px] [right:3px] [width:22px] [height:22px] [border:0] [border-radius:50%] [background:#302d29cc] [color:white] [cursor:pointer]" data-action="remove-existing-image" aria-label="Remove image ${index + 1}">×</button>
      </div>
    `).join("")}
  </div>`;
}

function imageUpload(label: string): string {
  return `<label>${label}<input data-field="evidenceFiles" type="file" accept="image/*" multiple /></label>`;
}

function profileInput(label: string, field: string, value: string, placeholder: string, type = "text", required = false): string {
  return `<label>${label}<input data-field="${field}" type="${type}" value="${escapeHtml(value)}" placeholder="${placeholder}" ${required ? "required" : ""} /></label>`;
}
