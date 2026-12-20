import { newId, type CustomSection, type Portfolio, type Settings, type SocialLink } from "../../../domain/portfolio";
import { escapeHtml } from "../../../shared/html";
import { compressImageFile } from "../../../shared/media";
import * as buttonStyles from "../../../shared/styles/buttons";
import * as editorStyles from "../../../shared/styles/editor";

const socialPlatforms: SocialLink["platform"][] = [
  "GitHub", "LinkedIn", "Instagram", "YouTube", "TikTok", "Pinterest", "Discord", "Linktree", "Other",
];
const languageProficiencyOptions: [Settings["languages"][number]["proficiency"], string][] = [
  ["A1", "Beginner (A1)"],
  ["A2", "Beginner (A2)"],
  ["B1", "Intermediate (B1)"],
  ["B2", "Intermediate (B2)"],
  ["C1", "Advanced (C1)"],
  ["C2", "Advanced (C2)"],
  ["fluent", "Fluent"],
  ["native", "Native"],
  ["native-rusty", "Native (rusty)"],
];

export function renderProfileSettingsSections(portfolio: Portfolio, account: { username: string; email: string }): string {
  const { settings } = portfolio;
  const platforms = settings.socialLinks.some((link) => link.platform === "Behance")
    ? [...socialPlatforms, "Behance" as const]
    : socialPlatforms;
  const socialInputs = platforms.map((platform) => {
    const saved = settings.socialLinks.find((link) => link.platform === platform);
    return `<div class="social-link-setting">
      <label>${platform === "Other" ? "Other social link" : platform}<input type="url" data-social-platform="${platform}" value="${escapeHtml(saved?.url ?? "")}" placeholder="https://${platform.toLowerCase()}.com/your-name" /></label>
      ${platform === "Other" ? `<label>Link name<input data-social-label value="${escapeHtml(saved?.label ?? "")}" maxlength="40" placeholder="Personal website" /></label>` : ""}
    </div>`;
  }).join("");
  const resumePreview = settings.resumePdf
    ? `<div data-resume-preview-container class="[display:grid] [gap:8px]"><iframe data-resume-preview title="Current resume PDF preview" src="${escapeHtml(settings.resumePdf)}" class="[width:100%] [height:280px] [border:1px_solid_var(--line)] [border-radius:8px]"></iframe><a href="${escapeHtml(settings.resumePdf)}" target="_blank" rel="noreferrer">Open ${escapeHtml(settings.resumeFilename || "current resume")}</a></div>`
    : `<div data-resume-preview-container><p data-resume-empty class="[margin:0] [color:var(--muted)] [font-size:10px]">No resume uploaded.</p></div>`;
  return `
      ${profileGroup("Account", `
          <label>Portfolio name<input name="title" value="${escapeHtml(settings.title)}" maxlength="60" required /></label>
          <label>Username<input name="profileUsername" value="${escapeHtml(account.username)}" maxlength="40" pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*" required /><span class="optional">Also updates the portfolio URL: /<span data-portfolio-path-preview>${escapeHtml(account.username)}</span></span></label>
          <label>Account email<input name="profileEmail" type="email" value="${escapeHtml(account.email)}" /></label>
          <div class="form-grid [display:grid] [grid-template-columns:1.5fr_1fr] [gap:12px] max-[520px]:[grid-template-columns:1fr]">
            <label>Current password<input name="currentPassword" type="password" autocomplete="current-password" /></label>
            <label>New password<input name="newPassword" type="password" autocomplete="new-password" minlength="12" placeholder="At least 12 characters" /></label>
          </div>
          <label>Confirm new password<input name="confirmNewPassword" type="password" autocomplete="new-password" minlength="12" /></label>
          <p class="[margin:0] [color:var(--muted)] [font-size:10px]">Enter your current password to save account changes. Leave the new password blank to keep it.</p>
        <details class="profile-subsection [display:grid] [gap:16px]">
          <summary class="${editorStyles.sectionTitleClasses}"><h2>Contacts and links</h2><i aria-hidden="true"></i></summary>
          <label>City or location<input name="contactCity" value="${escapeHtml(settings.contactCity)}" maxlength="100" placeholder="Portland, Oregon" /></label>
          <label>Phone number<input name="contactPhone" type="tel" value="${escapeHtml(settings.contactPhone)}" placeholder="+1 555 010 1234" /></label>
          <p class="[margin:0] [color:var(--muted)] [font-size:10px]">The account email above is also used as your public contact email.</p>
          <div class="social-links-settings [display:grid] [gap:12px]">${socialInputs}</div>
          <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
            <label>Resume / CV (PDF)<input name="resumePdfFile" type="file" accept="application/pdf,.pdf" /></label>
            <input type="checkbox" name="removeResumePdf" hidden />
            <button type="button" class="image-clear ${settings.resumePdf ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-resume" aria-label="Remove saved resume">×</button>
          </div>
          <input type="hidden" name="resumePdfStored" value="${escapeHtml(settings.resumePdf)}" />
          <input type="hidden" name="resumeFilenameStored" value="${escapeHtml(settings.resumeFilename)}" />
          ${resumePreview}
          <label>Resume button text<input name="resumeLabel" value="${escapeHtml(settings.resumeLabel)}" maxlength="60" /></label>
        </details>
      `)}
  `;
}

function renderProfileToggle(name: keyof Settings, label: string, checked: boolean): string {
  return `<label class="checkbox-setting [display:flex] [align-items:center] [gap:8px]"><input name="${name}" type="checkbox" ${checked ? "checked" : ""} />${label}</label>`;
}

function profileSelectOptions<T extends string>(choices: readonly T[], selected: T): string {
  return choices.map((value) => `<option value="${value}" ${selected === value ? "selected" : ""}>${value[0]!.toUpperCase()}${value.slice(1).replace("-", " ")}</option>`).join("");
}

export function renderSkillsTab(settings: Settings): string {
  return `
    <section class="${editorStyles.tabPageClasses}">
      <div class="${editorStyles.pageHeadingClasses}"><div><h1>Skills</h1><p>Organize skills, set proficiency, and choose where each section appears.</p></div></div>
      <form data-form="skills" class="settings-form ${editorStyles.settingsFormClasses}">
        ${profileGroup("Skills", `
          <p class="[margin:0] [color:var(--muted)] [font-size:10px]">Create skills once, group them into sections, set proficiency, then connect them to projects, categories, experience, education, and certifications.</p>
          <div class="skill-sections-list [display:grid] [gap:10px]">${settings.skillSections.map(renderSkillSection).join("")}</div>
          <button type="button" class="${buttonStyles.outlineButtonClasses}" data-action="add-skill-section">+ Add skill section</button>
          <div class="skill-catalog-list [display:grid] [gap:10px]">${settings.skillCatalog.map((skill, index) => renderSkill(skill, settings.skillSections, index, settings.skillCatalog.length)).join("")}</div>
          <button type="button" class="${buttonStyles.outlineButtonClasses}" data-action="add-skill">+ Add a skill</button>
        `, true)}
        ${profileGroup("Homepage skill display", `
          ${renderProfileToggle("showSkills", "Show skills on homepage", settings.showSkills)}
          <label>Skills heading<input name="skillsHeading" value="${escapeHtml(settings.skillsHeading)}" maxlength="60" /></label>
          <label>Skill display<select name="homepageAboutSkillDisplay">${profileSelectOptions(["bubbles", "proficiency-bars"], settings.homepageAboutSkillDisplay)}</select></label>
          <label>Skill arrangement<select name="homepageSkillGrouping">${profileSelectOptions(["flat", "sections"], settings.homepageSkillGrouping)}</select></label>
          <div class="conditional-settings [display:grid] [gap:13px]" data-visible-when="homepageAboutSkillDisplay:proficiency-bars">
            ${renderProfileToggle("homepageAboutSkillShowProficiency", "Show proficiency labels", settings.homepageAboutSkillShowProficiency)}
          </div>
          <div class="conditional-settings [display:grid] [gap:13px]" data-visible-when="homepageAboutSkillDisplay:bubbles">
            <label class="range-label">Space between skills <output>${settings.homepageAboutSkillGap}px</output><input name="homepageAboutSkillGap" type="range" min="0" max="24" step="1" value="${settings.homepageAboutSkillGap}" /></label>
          </div>
        `)}
        ${profileGroup("About page skills", `
          ${renderProfileToggle("showAboutPageSkills", "Show skills on About page", settings.showAboutPageSkills)}
          <label>Section heading<input name="aboutPageSkillsHeading" value="${escapeHtml(settings.aboutPageSkillsHeading)}" maxlength="60" /></label>
          <label>Skills layout<select name="aboutSkillLayout">${profileSelectOptions(["cards", "compact"], settings.aboutSkillLayout)}</select></label>
          <label>Skill arrangement<select name="aboutPageSkillGrouping">${profileSelectOptions(["flat", "sections"], settings.aboutPageSkillGrouping)}</select></label>
        `)}
        <button class="${buttonStyles.saveAppearanceBottomButtonClasses}" type="submit">Save skills</button>
      </form>
    </section>
  `;
}

export function renderLanguagesTab(settings: Settings): string {
  return `
    <section class="${editorStyles.tabPageClasses}">
      <div class="${editorStyles.pageHeadingClasses}"><div><h1>Languages</h1><p>Add languages and choose your proficiency level.</p></div></div>
      <form data-form="languages" class="settings-form ${editorStyles.settingsFormClasses}">
        ${profileGroup("Languages", `
          <div class="language-list [display:grid] [gap:10px]">${settings.languages.map(renderLanguage).join("")}</div>
          <button type="button" class="${buttonStyles.outlineButtonClasses}" data-action="add-language">+ Add a language</button>
        `, true)}
        ${profileGroup("Homepage language display", `
          ${renderProfileToggle("showLanguagesInAbout", "Show languages on homepage", settings.showLanguagesInAbout)}
          <label>Languages heading<input name="languagesHeading" value="${escapeHtml(settings.languagesHeading)}" maxlength="60" /></label>
          <label>Languages layout<select name="homepageAboutLanguageLayout">${profileSelectOptions(["cards", "compact"], settings.homepageAboutLanguageLayout)}</select></label>
        `)}
        ${profileGroup("About page languages", `
          ${renderProfileToggle("showAboutPageLanguages", "Show languages on About page", settings.showAboutPageLanguages)}
          <label>Section heading<input name="aboutPageLanguagesHeading" value="${escapeHtml(settings.aboutPageLanguagesHeading)}" maxlength="60" /></label>
          <label>Languages layout<select name="aboutLanguageLayout">${profileSelectOptions(["cards", "compact"], settings.aboutLanguageLayout)}</select></label>
        `)}
        <button class="${buttonStyles.saveAppearanceBottomButtonClasses}" type="submit">Save languages</button>
      </form>
    </section>
  `;
}

function profileGroup(title: string, content: string, open = false): string {
  return `<details class="settings-section [display:block] [padding-bottom:18px] [border-bottom:1px_solid_var(--line)]" ${open ? "open" : ""}><summary class="${editorStyles.sectionTitleClasses}"><h2>${title}</h2><i aria-hidden="true"></i></summary><div class="settings-section-content [display:grid] [gap:18px] [padding-top:16px]">${content}</div></details>`;
}

function renderCustomSection(section: CustomSection): string {
  return `
    <article class="custom-section-entry [display:grid] [gap:10px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#faf9f7]" data-id="${escapeHtml(section.id)}">
      <div class="[display:flex] [justify-content:space-between] [gap:12px]">
        <label class="[flex:1]">Section title<input data-field="title" value="${escapeHtml(section.title)}" maxlength="80" /></label>
        <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="remove-custom-section">Remove</button>
      </div>
      <label>Text<textarea data-field="body" rows="4">${escapeHtml(section.body)}</textarea></label>
    </article>
  `;
}

export function renderNewCustomSection(): string {
  return renderCustomSection({ id: newId(), title: "", body: "" });
}

function renderSkillSection(section: Settings["skillSections"][number]): string {
  return `<article class="skill-section-entry [display:grid] [grid-template-columns:1fr_auto] [gap:8px] [padding:10px] [border:1px_solid_var(--line)] [border-radius:8px]" data-id="${escapeHtml(section.id)}">
    <input type="hidden" name="skillSectionId" value="${escapeHtml(section.id)}" />
    <label>Skill section<input name="skillSectionName" value="${escapeHtml(section.name)}" maxlength="60" placeholder="Design" /></label>
    <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="remove-skill-section" aria-label="Remove skill section">Remove</button>
    <label class="[grid-column:1_/_-1]">Description<input name="skillSectionDescription" value="${escapeHtml(section.description)}" maxlength="140" placeholder="Visual and communication skills" /></label>
    <div class="[grid-column:1_/_-1] [display:flex] [flex-wrap:wrap] [gap:12px]">
      <label class="checkbox-setting"><input name="skillSectionShowHomepage" type="checkbox" ${section.showOnHomepage ? "checked" : ""} />Show on homepage</label>
      <label class="checkbox-setting"><input name="skillSectionShowAboutPage" type="checkbox" ${section.showOnAboutPage ? "checked" : ""} />Show on About page</label>
    </div>
  </article>`;
}

function renderSkill(skill: Settings["skillCatalog"][number], sections: Settings["skillSections"], index: number, total: number): string {
  return `<article class="skill-entry [display:grid] [grid-template-columns:1.2fr_1fr_1fr_auto] [align-items:end] [gap:8px] [padding:10px] [border:1px_solid_var(--line)] [border-radius:8px] max-[650px]:[grid-template-columns:1fr_1fr]" data-id="${escapeHtml(skill.id)}">
    <input type="hidden" name="skillId" value="${escapeHtml(skill.id)}" />
    <label>Skill<input name="skillName" value="${escapeHtml(skill.name)}" maxlength="60" placeholder="Illustration" /></label>
    <label>Section<select name="skillSection">${sections.map((section) => `<option value="${escapeHtml(section.id)}" ${skill.sectionId === section.id ? "selected" : ""}>${escapeHtml(section.name || "Untitled section")}</option>`).join("")}<option value="" ${!skill.sectionId || !sections.some((section) => section.id === skill.sectionId) ? "selected" : ""}>Uncategorized</option></select></label>
    <label>Proficiency<select name="skillProficiency">${[1, 2, 3, 4, 5].map((level) => `<option value="${level}" ${skill.proficiency === level ? "selected" : ""}>${level} / 5</option>`).join("")}</select></label>
    <div class="[display:flex] [gap:3px]">
      <button type="button" class="icon-button" data-action="move-skill" data-direction="up" ${index === 0 ? "disabled" : ""} aria-label="Move ${escapeHtml(skill.name)} up">↑</button>
      <button type="button" class="icon-button" data-action="move-skill" data-direction="down" ${index === total - 1 ? "disabled" : ""} aria-label="Move ${escapeHtml(skill.name)} down">↓</button>
      <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="remove-skill" aria-label="Remove skill">Remove</button>
    </div>
  </article>`;
}

function renderLanguage(language: Settings["languages"][number]): string {
  return `<article class="language-entry [display:grid] [grid-template-columns:1.2fr_1fr_auto] [align-items:end] [gap:8px] [padding:10px] [border:1px_solid_var(--line)] [border-radius:8px] max-[650px]:[grid-template-columns:1fr_1fr]" data-id="${escapeHtml(language.id)}">
    <input type="hidden" name="languageId" value="${escapeHtml(language.id)}" />
    <label>Language<input name="languageName" value="${escapeHtml(language.name)}" maxlength="60" placeholder="English" /></label>
    <label>Proficiency<select name="languageProficiency">${languageProficiencyOptions.map(([value, label]) => `<option value="${value}" ${language.proficiency === value ? "selected" : ""}>${label}</option>`).join("")}</select></label>
    <button type="button" class="${editorStyles.deleteButtonClasses}" data-action="remove-language" aria-label="Remove language">Remove</button>
  </article>`;
}

export function renderNewLanguage(): string {
  return renderLanguage({ id: newId(), name: "", proficiency: "B1" });
}

export function renderNewSkill(sections: Settings["skillSections"], index = 0, total = 1): string {
  return renderSkill({ id: newId(), name: "", proficiency: 3, sectionId: "" }, sections, index, total);
}

export function renderNewSkillSection(): string {
  return renderSkillSection({ id: newId(), name: "", description: "", showOnHomepage: true, showOnAboutPage: true });
}

export function collectSkillsContent(form: HTMLFormElement, settings: Settings): Partial<Settings> {
  const { skillCatalog, skillSections } = collectSkillCollections(form);
  const data = new FormData(form);
  return {
    skills: skillCatalog.map((skill) => skill.name),
    skillCatalog,
    skillSections,
    showSkills: data.get("showSkills") === "on",
    skillsHeading: form.elements.namedItem("skillsHeading") ? value(form, "skillsHeading") : settings.skillsHeading,
    showSkillsHeading: Boolean(value(form, "skillsHeading")),
    homepageAboutSkillDisplay: String(data.get("homepageAboutSkillDisplay") || settings.homepageAboutSkillDisplay) as Settings["homepageAboutSkillDisplay"],
    homepageAboutSkillShowProficiency: data.get("homepageAboutSkillShowProficiency") === "on",
    homepageAboutSkillGap: Number(data.get("homepageAboutSkillGap") ?? settings.homepageAboutSkillGap),
    homepageSkillGrouping: String(data.get("homepageSkillGrouping") || settings.homepageSkillGrouping) as Settings["homepageSkillGrouping"],
    showAboutPageSkills: data.get("showAboutPageSkills") === "on",
    aboutPageSkillsHeading: value(form, "aboutPageSkillsHeading"),
    aboutSkillLayout: String(data.get("aboutSkillLayout") || settings.aboutSkillLayout) as Settings["aboutSkillLayout"],
    aboutPageSkillGrouping: String(data.get("aboutPageSkillGrouping") || settings.aboutPageSkillGrouping) as Settings["aboutPageSkillGrouping"],
  };
}

export function collectLanguagesContent(form: HTMLFormElement, settings: Settings): Partial<Settings> {
  const languages = collectLanguageEntries(form);
  const data = new FormData(form);
  return {
    languages,
    showLanguagesInAbout: data.get("showLanguagesInAbout") === "on",
    languagesHeading: form.elements.namedItem("languagesHeading") ? value(form, "languagesHeading") : settings.languagesHeading,
    homepageAboutLanguageLayout: String(data.get("homepageAboutLanguageLayout") || settings.homepageAboutLanguageLayout) as Settings["homepageAboutLanguageLayout"],
    showAboutPageLanguages: data.get("showAboutPageLanguages") === "on",
    aboutPageLanguagesHeading: value(form, "aboutPageLanguagesHeading"),
    aboutLanguageLayout: String(data.get("aboutLanguageLayout") || settings.aboutLanguageLayout) as Settings["aboutLanguageLayout"],
  };
}

export async function collectProfileContent(form: HTMLFormElement, settings: Settings): Promise<Partial<Settings>> {
  const pictureFile = form.querySelector<HTMLInputElement>('[name="profilePictureFile"]')?.files?.[0];
  const removePicture = form.querySelector<HTMLInputElement>('[name="removeProfilePicture"]')?.checked ?? false;
  const resumeFile = form.querySelector<HTMLInputElement>('[name="resumePdfFile"]')?.files?.[0];
  const resumePdf = form.querySelector<HTMLInputElement>('[name="removeResumePdf"]')?.checked
    ? ""
    : resumeFile ? await readPdf(resumeFile) : String(new FormData(form).get("resumePdfStored") || settings.resumePdf);
    
  const resumeFilename = form.querySelector<HTMLInputElement>('[name="removeResumePdf"]')?.checked
    ? ""
    : resumeFile?.name ?? String(new FormData(form).get("resumeFilenameStored") || settings.resumeFilename);

  const customSections = [...form.querySelectorAll<HTMLElement>(".custom-section-entry")].map((entry): CustomSection => ({
    id: entry.dataset.id ?? newId(),
    title: entry.querySelector<HTMLInputElement>('[data-field="title"]')?.value.trim() ?? "",
    body: entry.querySelector<HTMLTextAreaElement>('[data-field="body"]')?.value.trim() ?? "",
  })).filter((section) => section.title && section.body);

  const platforms = settings.socialLinks.some((link) => link.platform === "Behance")
    ? [...socialPlatforms, "Behance" as const]
    : socialPlatforms;
  const socialLinks = platforms.map((platform): SocialLink | null => {
    const input = form.querySelector<HTMLInputElement>(`[data-social-platform="${platform}"]`);
    const url = input?.value.trim() ?? "";
    if (!url) return null;
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error(`Enter a valid ${platform} URL.`);
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error(`The ${platform} link must use http or https.`);
    }
    const label = platform === "Other"
      ? form.querySelector<HTMLInputElement>("[data-social-label]")?.value.trim() ?? ""
      : "";
    if (platform === "Other" && !label) throw new Error("Add a name for your other social link.");
    return { platform, url: parsed.toString(), ...(label ? { label } : {}) };
  }).filter((link): link is SocialLink => link !== null);
  const hasSkillControls = form.querySelector(".skill-catalog-list") !== null;
  const hasLanguageControls = form.querySelector(".language-list") !== null;
  const { skillCatalog, skillSections } = hasSkillControls
    ? collectSkillCollections(form)
    : { skillCatalog: settings.skillCatalog, skillSections: settings.skillSections };
  const languages = hasLanguageControls ? collectLanguageEntries(form) : settings.languages;
  return {
    heroEyebrow: value(form, "heroEyebrow"),
    heroTitle: value(form, "heroTitle"),
    heroDescription: value(form, "heroDescription"),
    subtitle: value(form, "heroDescription"),
    aboutTitle: value(form, "aboutTitle"),
    aboutText: value(form, "aboutText"),
    aboutPageTitle: value(form, "aboutPageTitle"),
    aboutPageText: value(form, "aboutPageText"),
    skillsHeading: value(form, "skillsHeading"),
    skills: skillCatalog.map((skill) => skill.name),
    skillCatalog,
    skillSections,
    languages,
    languagesHeading: value(form, "languagesHeading"),
    contactCity: value(form, "contactCity"),
    contactPhone: value(form, "contactPhone"),
    profilePicture: removePicture ? "" : pictureFile ? await compressImageFile(pictureFile) : String(new FormData(form).get("profilePictureStored") || settings.profilePicture),
    socialLinks,
    resumePdf,
    resumeFilename,
    resumeLabel: value(form, "resumeLabel"),
    customSections: customSections.length ? customSections : settings.customSections,
  };
}

function collectSkillCollections(form: HTMLFormElement): Pick<Settings, "skillCatalog" | "skillSections"> {
  const skillSections = [...form.querySelectorAll<HTMLElement>(".skill-section-entry")].map((entry) => ({
    id: entry.querySelector<HTMLInputElement>('[name="skillSectionId"]')?.value ?? newId(),
    name: entry.querySelector<HTMLInputElement>('[name="skillSectionName"]')?.value.trim() ?? "",
    description: entry.querySelector<HTMLInputElement>('[name="skillSectionDescription"]')?.value.trim() ?? "",
    showOnHomepage: entry.querySelector<HTMLInputElement>('[name="skillSectionShowHomepage"]')?.checked ?? true,
    showOnAboutPage: entry.querySelector<HTMLInputElement>('[name="skillSectionShowAboutPage"]')?.checked ?? true,
  })).filter((section) => section.name);
  const skillCatalog = [...form.querySelectorAll<HTMLElement>(".skill-entry")].map((entry) => ({
    id: entry.querySelector<HTMLInputElement>('[name="skillId"]')?.value ?? newId(),
    name: entry.querySelector<HTMLInputElement>('[name="skillName"]')?.value.trim() ?? "",
    sectionId: entry.querySelector<HTMLSelectElement>('[name="skillSection"]')?.value ?? "",
    proficiency: Number(entry.querySelector<HTMLSelectElement>('[name="skillProficiency"]')?.value ?? 3),
  })).filter((skill) => skill.name);
  const duplicate = skillCatalog.find((skill, index) =>
    skillCatalog.findIndex((other) => other.name.toLowerCase() === skill.name.toLowerCase()) !== index,
  );
  if (duplicate) throw new Error(`The skill "${duplicate.name}" is listed more than once.`);
  return { skillCatalog, skillSections };
}

function collectLanguageEntries(form: HTMLFormElement): Settings["languages"] {
  const languages = [...form.querySelectorAll<HTMLElement>(".language-entry")].map((entry) => {
    const proficiency = entry.querySelector<HTMLSelectElement>('[name="languageProficiency"]')?.value;
    const knownProficiency = languageProficiencyOptions.find(([value]) => value === proficiency)?.[0] ?? "B1";
    return {
      id: entry.querySelector<HTMLInputElement>('[name="languageId"]')?.value ?? newId(),
      name: entry.querySelector<HTMLInputElement>('[name="languageName"]')?.value.trim() ?? "",
      proficiency: knownProficiency,
    };
  }).filter((language) => language.name);
  const duplicate = languages.find((language, index) =>
    languages.findIndex((other) => other.name.toLowerCase() === language.name.toLowerCase()) !== index,
  );
  if (duplicate) throw new Error(`The language "${duplicate.name}" is listed more than once.`);
  return languages;
}

function value(form: HTMLFormElement, name: string): string {
  const field = form.elements.namedItem(name);
  return field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement ? field.value.trim() : "";
}

async function readPdf(file: File): Promise<string> {
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Choose a PDF file for your resume.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Resume PDFs must be 8 MB or smaller.");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:application/pdf;base64,${btoa(binary)}`;
}
