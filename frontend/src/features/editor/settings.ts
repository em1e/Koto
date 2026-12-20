import { starterSettings, type Portfolio, type Settings, type TextAlignment } from "../../domain/portfolio";
import { escapeHtml } from "../../shared/html";
import { monochromePalette } from "../../shared/colors";
import { portfolioFontFamily } from "../../shared/typography";
import { formPlaceholderClasses, layoutPreviewClasses } from "../../shared/style-utilities";
import { renderPortfolioHome } from "../public/portfolio-home";
import { bindPublicProjects } from "../public/projects/project-view";
import { bindPublicNav } from "../public/shared/public-navigation";
import { renderProfileSettingsSections } from "./profiles/profile-content";
import * as buttonStyles from "../../shared/styles/buttons";
import * as editorStyles from "../../shared/styles/editor";
import * as formStyles from "../../shared/styles/forms";

const homepageLayouts = [
  ["editorial", "Editorial", "Large, left-aligned introduction with generous spacing."],
  ["centered", "Centered", "Introduction text centered across the page."],
  ["split", "Asymmetric", "Introduction aligned to the right with open space."],
  ["minimal", "Compact", "A shorter introduction with less vertical space."],
] as const;

// render the settings form and live portfolio preview
export function renderSettings(
  portfolio: Portfolio,
  account: { username: string; email: string },
  previewOpen: boolean,
  previewFullWidth: boolean,
): string {
  const { settings } = portfolio;
  const previewClass = previewOpen ? "" : "hidden";

  return `
    <section class="${editorStyles.tabPageClasses}">
      <div class="${editorStyles.pageHeadingClasses}">
        <div>
          <h1>Settings</h1>
          <p>Set up your details, choose a look, and tune each section.</p>
        </div>
      </div>
      <form data-form="settings" class="settings-layout ${previewOpen ? "preview-open" : ""} ${previewFullWidth ? "preview-fullwidth" : ""} [display:block]">
        <button type="button" class="${editorStyles.previewToggleTabClasses}" data-action="toggle-preview" aria-expanded="${previewOpen}" aria-label="${previewOpen ? "Hide live preview" : "Show live preview"}">${previewOpen ? "Hide Preview" : "Side Preview"}</button>
        <button type="button" class="${editorStyles.previewWidthTabClasses}" data-action="toggle-preview-width" aria-pressed="${previewFullWidth}" aria-label="${previewFullWidth ? "Return to settings and sidebar preview" : "Expand preview to full width"}">${previewFullWidth ? "Side Preview" : "Full Preview"}</button>
        <div class="settings-form ${formPlaceholderClasses} ${editorStyles.settingsFormClasses}">
          ${renderProfileSettingsSections(portfolio, account)}
          ${renderLookAndFeel(settings, portfolio.appearanceTemplates)}
          ${renderAboutSettings(settings)}
          ${renderAboutPageSettingsFields(settings)}
          ${renderResponsiveSettings(settings)}
          ${renderContactPageSettings(settings)}
          ${renderExperienceSettings(settings)}
          ${renderEducationSettings(settings)}
          ${renderHobbiesSettings(settings)}
          ${renderCertificationSettings(settings)}
          ${renderProjectSettings(portfolio)}
          ${renderCategorySettings(settings)}
          ${renderFooterSettings(settings)}
          <button class="${buttonStyles.saveAppearanceBottomButtonClasses}" type="submit">Save settings</button>
        </div>
        <aside class="preview-card ${previewClass} ${editorStyles.previewCardClasses}" aria-label="Live portfolio preview">
          <div class="preview-label [display:flex] [justify-content:space-between] [gap:10px] [margin:0_2px] [color:#66717c] [font-size:8px] [font-weight:700] [letter-spacing:.7px] [&_span]:[color:#789477]">Live portfolio preview <span>UPDATES AS YOU EDIT</span></div>
          <div class="live-preview-scroll [min-height:0] [overflow:auto] [border:1px_solid_#e3e5e8] [border-radius:6px] [background:white] [.preview-fullwidth_&]:[border:0] [.preview-fullwidth_&]:[border-radius:0]">
            <iframe class="${editorStyles.livePreviewFrameClasses}" data-live-preview title="Live portfolio preview" sandbox="allow-same-origin allow-downloads"></iframe>
          </div>
          <button class="${buttonStyles.saveAppearanceButtonClasses}" type="submit">Save settings</button>
        </aside>
      </form>
    </section>
  `;
}

function renderAboutPageSettingsFields(settings: Settings): string {
  return renderSettingsGroup("About page", `
        <p class="[margin:0_0_4px] [color:var(--muted)] [font-size:10px] [line-height:1.6]">Choose what appears on your dedicated About page and how it is arranged.</p>
          ${renderToggle("showAboutPageHeading", "Show page heading", settings.showAboutPageHeading)}
          <label>Page heading<input name="aboutPageTitle" value="${escapeHtml(settings.aboutPageTitle)}" maxlength="80" /></label>
          <label>Heading alignment<select name="aboutPageHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutPageHeadingAlignment)}</select></label>
          ${renderToggle("showAboutPageIntroduction", "Show introduction text", settings.showAboutPageIntroduction)}
          <label>Longer introduction<textarea name="aboutPageText" rows="7" placeholder="Share more about who you are, what inspires your work, or the story behind your portfolio.">${escapeHtml(settings.aboutPageText)}</textarea></label>
          <label>About page quote<textarea name="aboutPageQuote" rows="3" maxlength="500" placeholder="A short quote that reflects your perspective.">${escapeHtml(settings.aboutPageQuote)}</textarea></label>
          <label>Quote attribution<input name="aboutPageQuoteAttribution" value="${escapeHtml(settings.aboutPageQuoteAttribution)}" maxlength="100" placeholder="Name or source (optional)" /></label>
          ${renderToggle("showAboutImageOnAboutPage", "Show profile image", settings.showAboutImageOnAboutPage)}
          ${renderLayoutPicker("aboutPageLayout", settings.aboutPageLayout, [
            ["in-containers", "In containers"],
            ["portrait-left", "Portrait left"],
            ["portrait-top", "Portrait above"],
            ["portrait-right", "Portrait right"],
            ["text-first", "Text first"],
          ])}
          <label>Introduction text alignment<select name="aboutTextAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutTextAlignment)}</select></label>
          <label>Section heading alignment<select name="aboutPageSectionHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutPageSectionHeadingAlignment)}</select></label>
        ${renderSettingsGroup("Hobbies", `
          ${renderToggle("showHobbyGalleryOnAboutPage", "Show hobbies", settings.showHobbyGalleryOnAboutPage)}
          <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showHobbyGalleryOnAboutPage">
            <label>Section heading<input name="aboutPageHobbiesHeading" value="${escapeHtml(settings.aboutPageHobbiesHeading)}" maxlength="60" /></label>
            ${renderVisualRadioPicker("aboutHobbyLayout", "Hobbies layout", [["masonry", "Masonry"], ["cards", "Cards"], ["compact", "Compact"]], settings.aboutHobbyLayout)}
          </div>
        `)}
        ${renderSettingsGroup("Contact and links", `
          ${renderToggle("showSocialLinksOnAboutPage", "Show social links", settings.showSocialLinksOnAboutPage)}
          ${renderToggle("showContactOnAboutPage", "Show contact details", settings.showContactOnAboutPage)}
          ${renderToggle("showResumeOnAboutPage", "Show resume download", settings.showResumeOnAboutPage)}
        `)}
      `, true);
}

// render saved appearance templates
function renderAppearanceTemplates(
  settings: Settings,
  templates: Portfolio["appearanceTemplates"],
): string {
  const savedThemes = templates.map((template) => {
    const image = template.settings.homepageBanner || template.settings.backgroundImage || "";
    const background = template.settings.background || settings.background;
    const imageStyle = image
      ? `background-image:linear-gradient(180deg, color-mix(in srgb, ${escapeHtml(background)} 82%, transparent), color-mix(in srgb, ${escapeHtml(background)} 96%, transparent)),url('${escapeHtml(image)}')`
      : "";

    return `
      <article class="appearance-template-card [position:relative] [overflow:visible] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
        <button type="button" class="[width:100%] [padding:6px] [border:0] [background:transparent] [text-align:left] [cursor:pointer]" data-action="apply-appearance-template" data-id="${escapeHtml(template.id)}" aria-label="Apply ${escapeHtml(template.name)} theme">
          <span class="[display:block] [height:66px] [border-radius:5px] [background-position:center] [background-size:cover]" style="background-color:${escapeHtml(background)};${imageStyle}"></span>
          <b class="[display:block] [overflow:hidden] [padding:8px_3px_3px] [font-size:10px] [text-overflow:ellipsis] [white-space:nowrap]">${escapeHtml(template.name)}</b>
        </button>
        <details class="[position:absolute] [top:10px] [right:10px] [z-index:2]">
          <summary class="icon-button [list-style:none] [width:25px] [height:25px] [border-radius:50%] [background:#ffffffdd] [text-align:center] [cursor:pointer]" aria-label="Actions for ${escapeHtml(template.name)}">···</summary>
          <div class="[position:absolute] [top:28px] [right:0] [display:grid] [min-width:150px] [padding:5px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff] [box-shadow:0_8px_22px_#0002]">
            <button type="button" class="button quiet [justify-content:start]" data-action="duplicate-appearance-template" data-id="${escapeHtml(template.id)}">Duplicate</button>
            <button type="button" class="button quiet [justify-content:start]" data-action="overwrite-appearance-template" data-id="${escapeHtml(template.id)}">Overwrite with current</button>
            <button type="button" class="button quiet [justify-content:start]" data-action="delete-appearance-template" data-id="${escapeHtml(template.id)}">Delete</button>
          </div>
        </details>
      </article>
    `;
  }).join("");
  const newThemeCard = `
    <button type="button" class="new-appearance-template [display:grid] [align-content:start] [gap:7px] [padding:6px] [border:1px_dashed_#c7c1ba] [border-radius:8px] [background:transparent] [text-align:left] [cursor:pointer]" data-action="save-appearance-template">
      <span class="[display:grid] [height:66px] [place-items:center] [border-radius:5px] [background:#f3f1ee] [color:#8f877e] [font-size:26px]">+</span>
      <b class="[padding:8px_3px_3px] [color:#625c55] [font-size:10px] [font-weight:500]">New theme template</b>
    </button>
  `;

  return `
    <div class="[display:grid] [gap:9px]">
      <span class="[color:#625c55] [font-size:10px] [font-weight:600]">Theme templates</span>
      <div class="appearance-template-grid [display:grid] [grid-template-columns:repeat(3,_minmax(0,_1fr))] [gap:9px] max-[760px]:[grid-template-columns:repeat(2,_minmax(0,_1fr))]">
        ${savedThemes}
        ${newThemeCard}
      </div>
    </div>
  `;
}

// render colors, images, typography, and shared layout options
function renderLookAndFeel(settings: Settings, templates: Portfolio["appearanceTemplates"]): string {
  const themeChoices = `
    <div class="choice-row [display:grid] [grid-template-columns:1fr_1fr] [gap:9px] [margin-bottom:5px]">
      <button type="button" class="choice ${settings.theme === "mono" ? "selected" : ""} ${editorStyles.choiceClasses}" data-theme="mono">
        <span class="${editorStyles.choiceSwatchClasses}"></span>
        <b>Monochrome</b>
        <small>Automatically balanced tones</small>
      </button>
      <button type="button" class="choice ${settings.theme === "custom" ? "selected" : ""} ${editorStyles.choiceClasses}" data-theme="custom">
        <span class="choice-swatch custom-swatch [width:100%] [height:30px] [margin-bottom:5px] [border-radius:4px] [background:linear-gradient(90deg,_#cad8cc_25%,_#f0d7bc_25%_50%,_#bf9db1_50%_75%,_#d27455_75%)]"></span>
        <b>Custom palette</b>
        <small>Choose every color</small>
      </button>
    </div>
  `;
  const backgroundImage = `
    <div class="[display:grid] [gap:12px] [padding:14px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
    <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
      <label>
        Background picture
        <input name="backgroundImageFile" type="file" accept="image/*" />
      </label>
      <input type="hidden" name="backgroundImageStored" value="${escapeHtml(settings.backgroundImage)}" />
      <input type="checkbox" name="removeBackgroundImage" hidden />
      <button type="button" class="image-clear ${settings.backgroundImage ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-setting-image" data-field="backgroundImage" aria-label="Remove background picture">×</button>
    </div>
    <div data-visible-when="image:backgroundImage">
      ${renderImagePositionControl(
        "backgroundImagePosition",
        "Background picture position",
        settings.backgroundImagePositionX,
        settings.backgroundImagePositionY,
        settings.backgroundImage,
      )}
    </div>
    </div>
  `;
  const homepageBanner = `
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showHomepageBanner">
      <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
        <label>
          Banner image
          <input name="homepageBannerFile" type="file" accept="image/*" />
        </label>
        <input type="hidden" name="homepageBannerStored" value="${escapeHtml(settings.homepageBanner)}" />
        <input type="checkbox" name="removeHomepageBanner" hidden />
        <button type="button" class="image-clear ${settings.homepageBanner ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-setting-image" data-field="homepageBanner" aria-label="Remove homepage banner">×</button>
      </div>
      <div data-visible-when="image:homepageBanner">
        ${renderImagePositionControl(
          "homepageBannerPosition",
          "Image crop position",
          settings.homepageBannerPositionX,
          settings.homepageBannerPositionY,
          settings.homepageBanner,
        )}
      </div>
      <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
        Banner height
        <span class="banner-height-value">${settings.homepageBannerHeight}vh</span>
        <input name="homepageBannerHeight" type="range" min="20" max="75" step="5" value="${settings.homepageBannerHeight}" />
      </label>
    </div>
  `;
  const customColors = `
    <div class="custom-colors ${settings.theme === "custom" ? "" : "hidden"} ${editorStyles.customColorsClasses}">
      <label>Card background<input name="surface" type="color" value="${escapeHtml(settings.surface)}" /></label>
      <label>Main text<input name="text" type="color" value="${escapeHtml(settings.text)}" /></label>
      <label>Quiet text<input name="muted" type="color" value="${escapeHtml(settings.muted)}" /></label>
      <label>Accent color<input name="accent" type="color" value="${escapeHtml(settings.accent)}" /></label>
      <p data-contrast-warning class="[grid-column:1_/_-1] [margin:0] [color:#a63b24] [font-size:10px]" role="status" hidden></p>
    </div>
  `;

  return renderSettingsGroup("Look & feel", `
    ${renderAppearanceTemplates(settings, templates)}
    <input type="hidden" name="theme" value="${settings.theme}" />
    ${themeChoices}
    <label>
      Background color
      <div class="${editorStyles.colorInputClasses}">
        <input name="background" type="color" value="${escapeHtml(settings.background)}" />
        <span>${escapeHtml(settings.background)}</span>
      </div>
    </label>
    ${backgroundImage}
    ${renderNavigationSettings(settings)}
    ${renderToggle("showHomepageBanner", "Show homepage banner", settings.showHomepageBanner)}
    ${homepageBanner}
    ${customColors}
    <details class="[display:grid] [gap:14px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Shared button styling</summary>
      <p class="settings-hint">Used for project links, read-more buttons, and skill buttons. Skill buttons keep their default background on hover.</p>
      <div class="[display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:9px]">
        <label>Background<input name="buttonBackground" type="color" value="${escapeHtml(settings.buttonBackground)}" /></label>
        <label>Hover background<input name="buttonHoverBackground" type="color" value="${escapeHtml(settings.buttonHoverBackground)}" /></label>
        <label>Text<input name="buttonTextColor" type="color" value="${escapeHtml(settings.buttonTextColor)}" /></label>
        <label>Hover text<input name="buttonHoverTextColor" type="color" value="${escapeHtml(settings.buttonHoverTextColor)}" /></label>
        <label>Border<input name="buttonBorderColor" type="color" value="${escapeHtml(settings.buttonBorderColor)}" /></label>
        <label class="range-label">Border width <output>${settings.buttonBorderWidth}px</output><input name="buttonBorderWidth" type="range" min="0" max="5" step="1" value="${settings.buttonBorderWidth}" /></label>
      </div>
      <div class="[display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:9px]">
        <label class="range-label">Horizontal padding <output>${settings.buttonPaddingX}px</output><input name="buttonPaddingX" type="range" min="0" max="40" step="1" value="${settings.buttonPaddingX}" /></label>
        <label class="range-label">Vertical padding <output>${settings.buttonPaddingY}px</output><input name="buttonPaddingY" type="range" min="0" max="24" step="1" value="${settings.buttonPaddingY}" /></label>
        <label class="range-label">Corner radius <output>${settings.buttonRadius}px</output><input name="buttonRadius" type="range" min="0" max="40" step="1" value="${settings.buttonRadius}" /></label>
      </div>
      ${renderToggle("buttonBold", "Bold button text", settings.buttonBold)}
    </details>
    <label>Heading font<select name="headingFont">${renderFontOptions(settings.headingFont)}</select></label>
    <label>Body font<select name="bodyFont">${renderFontOptions(settings.bodyFont)}</select></label>
    ${renderDateFormatControl(settings)}
    <label>Global section heading alignment<select name="globalHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.globalHeadingAlignment)}</select></label>
    <label>Density / spacing<select name="density">
      ${(["compact", "balanced", "airy", "custom"] as const).map((density) => `<option value="${density}" ${settings.density === density ? "selected" : ""}>${density[0]!.toUpperCase()}${density.slice(1)}</option>`).join("")}
    </select></label>
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:10px] [padding:10px] [border-top:1px_solid_var(--line)]" data-visible-when="density:custom">
      <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
        Space between homepage sections
        <span class="spacing-value">${settings.sectionSpacing}px</span>
        <input name="sectionSpacing" type="range" min="24" max="120" step="4" value="${settings.sectionSpacing}" />
      </label>
    </div>
    <details class="[display:grid] [gap:16px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Advanced spacing and effects</summary>
    <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
      Overall text size
      <span class="type-scale-value">${Math.round(settings.typeScale * 100)}%</span>
      <input name="typeScale" type="range" min="0.85" max="1.25" step="0.05" value="${settings.typeScale}" />
    </label>
    <label>Section background treatment<select name="sectionBackgroundMode">${renderSelectOptions(["text", "sections", "everything", "none"], settings.sectionBackgroundMode)}</select></label>
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="sectionBackgroundMode:sections,everything">
      <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
        Section container opacity
        <span class="container-opacity-value">${settings.sectionContainerOpacity}%</span>
        <input name="sectionContainerOpacity" type="range" min="20" max="100" step="5" value="${settings.sectionContainerOpacity}" />
      </label>
    </div>
    <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
      Project popup opacity
      <span class="popup-opacity-value">${settings.projectPopupOpacity}%</span>
      <input name="projectPopupOpacity" type="range" min="75" max="100" step="1" value="${settings.projectPopupOpacity}" />
    </label>
    <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
      Default project popup cover height
      <span class="popup-cover-height-value">${settings.projectPopupCoverHeight}px</span>
      <input name="projectPopupCoverHeight" type="range" min="50" max="300" step="10" value="${settings.projectPopupCoverHeight}" />
    </label>
    <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">Background overlay <output>${settings.backgroundOverlay}%</output><input name="backgroundOverlay" type="range" min="0" max="80" step="5" value="${settings.backgroundOverlay}" /></label>
    <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">Background image blur <output>${settings.backgroundBlur}px</output><input name="backgroundBlur" type="range" min="0" max="16" step="1" value="${settings.backgroundBlur}" /></label>
    <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
      Corner roundness
      <span class="range-value [color:#90887f] [font-size:10px] [font-weight:400]">${settings.radius}px</span>
      <input name="radius" type="range" min="0" max="36" value="${settings.radius}" />
    </label>
    <label>Border style<select name="border">${renderSelectOptions(["solid", "dotted", "dashed", "double", "none"], settings.border)}</select></label>
    ${renderToggle("useSectionAlignmentOverrides", "Override alignment for individual sections", settings.useSectionAlignmentOverrides)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:10px] [padding:10px] [border-top:1px_solid_var(--line)]" data-visible-when="useSectionAlignmentOverrides">
      ${renderAlignmentControl("aboutHeadingAlignment", "About heading", settings.aboutHeadingAlignment)}
      ${renderAlignmentControl("skillsHeadingAlignment", "Skills heading", settings.skillsHeadingAlignment)}
      ${renderAlignmentControl("experienceHeadingAlignment", "Experience heading", settings.experienceHeadingAlignment)}
      ${renderAlignmentControl("educationHeadingAlignment", "Education heading", settings.educationHeadingAlignment)}
      ${renderAlignmentControl("hobbiesHeadingAlignment", "Hobbies heading", settings.hobbiesHeadingAlignment)}
      ${renderAlignmentControl("certificationsHeadingAlignment", "Certifications heading", settings.certificationsHeadingAlignment)}
      ${renderAlignmentControl("categorySectionHeadingAlignment", "Categories heading", settings.categorySectionHeadingAlignment)}
      ${renderAlignmentControl("projectSectionHeadingAlignment", "Projects heading", settings.projectSectionHeadingAlignment)}
      ${renderAlignmentControl("categoryTagsHeadingAlignment", "Category tags heading", settings.categoryTagsHeadingAlignment)}
      ${renderAlignmentControl("featuredWorkHeadingAlignment", "Featured work heading", settings.featuredWorkHeadingAlignment)}
      ${renderAlignmentControl("categoryGalleryHeadingAlignment", "Category project gallery heading", settings.categoryGalleryHeadingAlignment)}
    </div>
    </details>
    ${renderSectionOrder(settings)}
  `, false);
}

function renderSectionOrder(settings: Settings): string {
  const sections = [
    ["about", "About"],
    ["experience", "Experience"],
    ["education", "Education"],
    ["hobbies", "Hobbies"],
    ["certifications", "Certifications"],
    ["work", "Categories and projects"],
    ...settings.customSections.map((section) => [`custom:${section.id}`, section.title] as const),
  ] as const;
  const order = [...settings.homeSectionOrder];
  for (const [id] of sections) if (!order.includes(id)) order.push(id);
  const orderedSections = order.map((id) => sections.find(([key]) => key === id)).filter((item): item is (typeof sections)[number] => Boolean(item));
  return `
    <details class="[display:grid] [gap:16px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Homepage section order</summary>
      <p class="[color:var(--muted)] [font-size:10px]">Drag sections or use the arrows to change their public order.</p>
      <input type="hidden" name="homeSectionOrder" value="${escapeHtml(order.join(","))}" />
      <ol class="home-section-order [display:grid] [gap:5px] [padding:0] [list-style:none]">
        ${orderedSections.map(([id, label], index) => `<li draggable="true" data-section-id="${escapeHtml(id)}" class="[display:flex] [align-items:center] [justify-content:space-between] [gap:8px] [padding:6px_8px] [border:1px_solid_var(--line)] [border-radius:6px] [cursor:grab]"><span>${escapeHtml(label)}</span><span class="[display:flex] [gap:4px]"><button type="button" data-action="move-home-section" data-id="${escapeHtml(id)}" data-direction="up" ${index === 0 ? "disabled" : ""} aria-label="Move ${escapeHtml(label)} up">↑</button><button type="button" data-action="move-home-section" data-id="${escapeHtml(id)}" data-direction="down" ${index === orderedSections.length - 1 ? "disabled" : ""} aria-label="Move ${escapeHtml(label)} down">↓</button></span></li>`).join("")}
      </ol>
    </details>
  `;
}

function renderHomepageLayoutChoices(settings: Settings): string {
  const layouts = homepageLayouts.map(([key, title, description]) => `
    <button type="button" class="layout-choice ${settings.homepageLayout === key ? "selected" : ""} ${editorStyles.layoutChoiceClasses}" data-layout="${key}" aria-pressed="${settings.homepageLayout === key}">
      <span class="${editorStyles.layoutPreviewClasses} ${layoutPreviewClasses(key)}"><i></i><i></i><i></i></span>
      <b>${title}</b><small>${description}</small>
    </button>
  `).join("");
  return `
    <input type="hidden" name="homepageLayout" value="${settings.homepageLayout}" />
    <div class="[display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:10px]">${layouts}</div>
    ${renderToggle("showHeroEyebrow", "Show small intro line", settings.showHeroEyebrow)}
    ${renderToggle("showHeroTitle", "Show homepage title", settings.showHeroTitle)}
    ${renderToggle("showHeroDescription", "Show homepage description line", settings.showHeroDescription)}
    <details class="[display:grid] [gap:16px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Advanced heading spacing</summary>
      <label>Main heading alignment<select name="heroAlignment">${renderSelectOptions(["left", "center", "right"], settings.heroAlignment)}</select></label>
      <label class="range-label">Space above main heading<output>${settings.heroSpaceAbove}px</output><input name="heroSpaceAbove" type="range" min="0" max="220" step="5" value="${settings.heroSpaceAbove}" /></label>
      <label class="range-label">Space below main heading<output>${settings.heroSpaceBelow}px</output><input name="heroSpaceBelow" type="range" min="0" max="220" step="5" value="${settings.heroSpaceBelow}" /></label>
    </details>
  `;
}

function renderNavigationSettings(settings: Settings): string {
  return renderSettingsGroup("Navbar", `
    ${renderToggle("navShowHome", "Show Home link", settings.navShowHome)}
    ${renderToggle("navShowAbout", "Show About link when the section is available", settings.navShowAbout)}
    ${renderToggle("showContactPage", "Show Contact page link", settings.showContactPage)}
    ${renderToggle("navShowCategories", "Show category links", settings.navShowCategories)}
    ${renderToggle("showSubcategoriesInNav", "Show subcategories", settings.showSubcategoriesInNav)}
    <label>Navigation placement<select name="nav">${renderSelectOptions(["top", "left", "right", "bottom"], settings.nav)}</select></label>
    ${renderToggle("navHoverBackground", "Show a background when hovering over navigation links", settings.navHoverBackground)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:16px]" data-visible-when="navHoverBackground">
      <div class="[display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:12px]">
        <label>Hover background<input name="navHoverColor" type="color" value="${escapeHtml(settings.navHoverColor)}" /></label>
        <label>Hover text<input name="navHoverTextColor" type="color" value="${escapeHtml(settings.navHoverTextColor)}" /></label>
      </div>
    </div>
    <label>Link background<select name="navLinkBackground">
      <option value="transparent" ${settings.navLinkBackground === "transparent" ? "selected" : ""}>Transparent</option>
      <option value="custom" ${settings.navLinkBackground !== "transparent" ? "selected" : ""}>Custom color</option>
    </select></label>
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:14px]" data-visible-when="navLinkBackground:custom">
      <label>Link background color<input name="navLinkBackgroundColor" type="color" value="${escapeHtml(settings.navLinkBackground === "transparent" ? "#ffffff" : settings.navLinkBackground)}" /></label>
    </div>
    <div class="[display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:12px]">
      <label>Link text color<input name="navLinkTextColor" type="color" value="${escapeHtml(settings.navLinkTextColor)}" /></label>
      <label>Navigation font<select name="navFont">${renderSelectOptions(["body", "serif", "mono"], settings.navFont)}</select></label>
      <label>Link alignment<select name="navAlignment">${renderSelectOptions(["left", "center", "right"], settings.navAlignment)}</select></label>
      <label class="range-label">Text size <output>${settings.navFontSize}px</output><input name="navFontSize" type="range" min="8" max="24" step="1" value="${settings.navFontSize}" /></label>
      <label class="range-label">Space between links <output>${settings.navGap}px</output><input name="navGap" type="range" min="0" max="60" step="1" value="${settings.navGap}" /></label>
      <label class="range-label">Horizontal padding <output>${settings.navLinkPaddingX}px</output><input name="navLinkPaddingX" type="range" min="0" max="30" step="1" value="${settings.navLinkPaddingX}" /></label>
      <label class="range-label">Vertical padding <output>${settings.navLinkPaddingY}px</output><input name="navLinkPaddingY" type="range" min="0" max="20" step="1" value="${settings.navLinkPaddingY}" /></label>
      <label class="range-label">Corner radius <output>${settings.navLinkRadius}px</output><input name="navLinkRadius" type="range" min="0" max="30" step="1" value="${settings.navLinkRadius}" /></label>
    </div>
    ${renderToggle("showContact", "Show quick email action in navigation", settings.showContact)}
  `);
}

function renderContactPageSettings(settings: Settings): string {
  return renderSettingsGroup("Contact page", `
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:16px]" data-visible-when="showContactPage">
      <label>Page heading<input name="contactPageTitle" value="${escapeHtml(settings.contactPageTitle)}" maxlength="80" /></label>
      <label>Introduction<textarea name="contactPageText" rows="4" maxlength="500" placeholder="Tell visitors what they can contact you about.">${escapeHtml(settings.contactPageText)}</textarea></label>
      <p class="[margin:0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">Visitors can use a short message form that opens their email app. Your email, phone, location, and social links are managed under Account.</p>
    </div>
  `);
}

function renderResponsiveSettings(settings: Settings): string {
  return renderSettingsGroup("Responsive layout", `
    ${renderToggle("flexibleLayout", "Adapt galleries and navigation to the available screen width", settings.flexibleLayout)}
    <p class="[margin:0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">When enabled, galleries choose readable column counts and navigation reflows on tablets and smaller screens. This overrides the fixed projects-per-row setting.</p>
  `);
}

function renderAboutSettings(settings: Settings): string {
  return renderSettingsGroup("About", `
    ${renderHomepageLayoutChoices(settings)}
    <label>Small introduction line<input name="heroEyebrow" value="${escapeHtml(settings.heroEyebrow)}" maxlength="100" /></label>
    <label>Homepage title<input name="heroTitle" value="${escapeHtml(settings.heroTitle || settings.title)}" maxlength="80" /></label>
    <label>Homepage introduction<textarea name="heroDescription" rows="3" maxlength="220">${escapeHtml(settings.heroDescription || settings.subtitle)}</textarea></label>
    ${renderToggle("showAbout", "Show About section on homepage", settings.showAbout)}
    <label>About heading<input name="aboutTitle" value="${escapeHtml(settings.aboutTitle)}" maxlength="80" /></label>
    <label>Short introduction<textarea name="aboutText" rows="4">${escapeHtml(settings.aboutText)}</textarea></label>
    <label>Quote<textarea name="homepageAboutQuote" rows="3" maxlength="500" placeholder="A short quote for your homepage About section.">${escapeHtml(settings.homepageAboutQuote)}</textarea></label>
    <label>Quote attribution<input name="homepageAboutQuoteAttribution" value="${escapeHtml(settings.homepageAboutQuoteAttribution)}" maxlength="100" placeholder="Name or source (optional)" /></label>
    <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
      <label>Profile picture<input name="profilePictureFile" type="file" accept="image/*" /></label>
      <input type="checkbox" name="removeProfilePicture" hidden />
      <button type="button" class="image-clear ${settings.profilePicture ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-setting-image" data-field="profilePicture" aria-label="Remove saved profile picture">×</button>
    </div>
    <input type="hidden" name="profilePictureStored" value="${escapeHtml(settings.profilePicture)}" />
    <div data-profile-picture-preview-container class="[display:grid] [gap:8px]">${settings.profilePicture
      ? `<img data-profile-picture-preview src="${escapeHtml(settings.profilePicture)}" alt="Current profile picture" class="[max-width:180px] [max-height:180px] [border-radius:8px] [object-fit:cover]" />`
      : `<p data-profile-picture-empty class="[margin:0] [color:var(--muted)] [font-size:10px]">No profile picture uploaded.</p>`}</div>
    ${renderSettingsGroup("Homepage About section", `
    ${renderLayoutPicker("homepageAboutLayout", settings.homepageAboutLayout, [
      ["in-containers", "In containers"],
      ["portrait-left", "Portrait left"],
      ["portrait-top", "Portrait above"],
      ["portrait-right", "Portrait right"],
      ["text-first", "Text first"],
    ])}
    ${renderToggle("showAboutImage", "Show profile image", settings.showAboutImage)}
    <label>Background coverage<select name="homepageAboutBackground">${renderSelectOptions(["text", "section", "none"], settings.homepageAboutBackground)}</select></label>
    ${renderToggle("showSocialLinksInAbout", "Show social links on homepage", settings.showSocialLinksInAbout)}
    ${renderToggle("showContactInAbout", "Show contact details on homepage", settings.showContactInAbout)}
    ${renderToggle("showResumeInAbout", "Show resume download on homepage", settings.showResumeInAbout)}
    <label>Read-more link style<select name="aboutReadMoreStyle">${renderSelectOptions(["link", "button"], settings.aboutReadMoreStyle)}</select></label>
    <details class="[display:grid] [gap:14px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Advanced homepage About settings</summary>
      <label>Content columns<select name="homepageAboutColumns">${renderSelectOptions(["1", "2", "3"], String(settings.homepageAboutColumns))}</select></label>
      <label class="range-label">Portrait width <output>${settings.homepageAboutPortraitWidth}%</output><input name="homepageAboutPortraitWidth" type="range" min="20" max="60" step="2" value="${settings.homepageAboutPortraitWidth}" /></label>
      <label class="range-label">Minimum section height <output>${settings.homepageAboutMinHeight}px</output><input name="homepageAboutMinHeight" type="range" min="0" max="720" step="20" value="${settings.homepageAboutMinHeight}" /></label>
      <label class="range-label">About text height limit <output>${settings.homepageAboutTextMaxHeight ? `${settings.homepageAboutTextMaxHeight}px` : "No limit"}</output><input name="homepageAboutTextMaxHeight" type="range" min="0" max="720" step="20" value="${settings.homepageAboutTextMaxHeight}" /></label>
    </details>
    `)}
  `, false);
}

function renderLayoutPicker<T extends string>(
  name: string,
  selected: T,
  choices: readonly (readonly [T, string])[],
): string {
  const action = name === "homepageAboutLayout" ? "homepage-about-layout" : "about-page-layout";
  const scope = name === "homepageAboutLayout" ? "This changes the profile image and text arrangement on the homepage." : "This changes the portrait and text arrangement on the About page.";
  return `<input type="hidden" name="${name}" value="${selected}" />
    <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">${scope}</p>
    <div class="about-layout-picker [display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [gap:10px]">
      ${choices.map(([value, label]) => `<button type="button" class="layout-choice ${selected === value ? "selected" : ""} ${editorStyles.layoutChoiceClasses}" data-${action}="${value}" aria-pressed="${selected === value}"><span class="about-layout-preview about-layout-preview-${name}-${value}" aria-hidden="true"><i></i><span><b></b><small></small><small></small></span></span><b>${label}</b></button>`).join("")}
    </div>`;
}

function renderCategoryLayoutPicker(selected: Settings["homeCategoryDisplay"]): string {
  const choices = [
    ["image-left", "Image on the left"],
    ["image-right", "Image on the right"],
  ] as const;
  return `
    <fieldset class="category-layout-picker">
      <legend>Category card image placement</legend>
      <p class="[margin:-4px_0_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">Choose which side the image appears on each category card on the homepage.</p>
      <div>
        ${choices.map(([value, label]) => `
          <label class="category-layout-choice ${selected === value ? "selected" : ""} ${editorStyles.layoutChoiceClasses}">
            <input type="radio" name="homeCategoryDisplay" value="${value}" ${selected === value ? "checked" : ""} />
            <span class="category-layout-preview category-layout-preview-${value}" aria-hidden="true"><i></i><span><b></b><small></small><small></small></span></span>
            <b>${label}</b>
          </label>
        `).join("")}
      </div>
    </fieldset>
  `;
}

function renderVisualRadioPicker<T extends string>(
  name: string,
  legend: string,
  choices: readonly (readonly [T, string])[],
  selected: T,
): string {
  return `
    <fieldset class="visual-option-picker">
      <legend>${legend}</legend>
      <div>
        ${choices.map(([value, label]) => `
          <label class="visual-option-choice ${selected === value ? "selected" : ""}">
            <input type="radio" name="${name}" value="${value}" ${selected === value ? "checked" : ""} />
            <span class="visual-layout-preview visual-layout-preview-${name}-${value}" aria-hidden="true">${renderVisualLayoutPreview(name, value)}</span>
            <b>${label}</b>
          </label>
        `).join("")}
      </div>
    </fieldset>
  `;
}

function renderVisualLayoutPreview(name: string, value: string): string {
  if (name === "hobbiesLayout" || name === "aboutHobbyLayout") {
    if (value === "alternating") {
      return `<span class="preview-alternating-row"><i></i><span><b></b><small></small></span></span><span class="preview-alternating-row"><i></i><span><b></b><small></small></span></span>`;
    }
    if (value === "masonry") return "<i></i><i></i><i></i><i></i>";
    if (value === "compact") return "<i></i><i></i><i></i>";
    return `<span class="preview-hobby-card"><i></i><b></b></span><span class="preview-hobby-card"><i></i><b></b></span><span class="preview-hobby-card"><i></i><b></b></span>`;
  }
  if (["experienceLayout", "educationLayout", "certificationsLayout"].includes(name)) {
    if (value === "timeline") return "<i></i><i></i><i></i><i></i>";
    if (value === "compact") {
      return `<span class="preview-compact-entry"><i></i><span><b></b><small></small></span></span><span class="preview-compact-entry"><i></i><span><b></b><small></small></span></span><span class="preview-compact-entry"><i></i><span><b></b><small></small></span></span>`;
    }
  }
  if (value === "cards" || value === "gallery" || value === "featured-gallery" || value === "all-gallery") {
    return "<i></i><i></i><i></i>";
  }
  return "<i></i><i></i><i></i>";
}

function renderDateFormatControl(settings: Settings): string {
  return `<label>Global date format<select name="projectDateFormat">
    ${[
      ["DD/MM/YYYY", "Full date — DD/MM/YYYY"],
      ["MM/DD/YYYY", "Full date — MM/DD/YYYY"],
      ["YYYY-MM-DD", "Full date — YYYY-MM-DD"],
      ["MM/YY", "Month and year — MM/YY"],
      ["MM-YYYY", "Month and year — MM-YYYY"],
      ["MM.YYYY", "Month and year — MM.YYYY"],
      ["MMM YYYY", "Month and year — Jan 2025"],
      ["YYYY", "Year only — YYYY"],
    ].map(([value, label]) => `<option value="${value}" ${settings.projectDateFormat === value ? "selected" : ""}>${label}</option>`).join("")}
  </select></label>`;
}

// render the job experience display options
function renderExperienceSettings(settings: Settings): string {
  const visibilityToggles = [
    renderToggle("showExperienceDates", "Dates", settings.showExperienceDates),
    renderToggle("showExperienceOrganization", "Organization", settings.showExperienceOrganization),
    renderToggle("showExperienceLocation", "Location", settings.showExperienceLocation),
    renderToggle("showExperienceDescription", "Description", settings.showExperienceDescription),
    renderToggle("showExperienceEvidence", "Evidence photos", settings.showExperienceEvidence),
  ].join("");

  return renderSettingsGroup("Experience", `
    ${renderToggle("showExperience", "Show job experience", settings.showExperience)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showExperience">
      <label>
        Experience section heading
        <input name="experienceHeading" value="${escapeHtml(settings.experienceHeading)}" maxlength="80" />
      </label>
      ${renderVisualRadioPicker("experienceLayout", "Experience layout", [["timeline", "Timeline"], ["cards", "Cards"], ["compact", "Compact"]], settings.experienceLayout)}
      <div class="experience-visibility [display:grid] [gap:8px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff]">
        <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">Show in experience entries</span>
        ${visibilityToggles}
      </div>
    </div>
  `);
}

function renderEducationSettings(settings: Settings): string {
  const visibilityToggles = [
    renderToggle("showEducationDates", "Dates", settings.showEducationDates),
    renderToggle("showEducationOrganization", "Institution and qualification", settings.showEducationOrganization),
    renderToggle("showEducationLocation", "Location", settings.showEducationLocation),
    renderToggle("showEducationDescription", "Description", settings.showEducationDescription),
    renderToggle("showEducationEvidence", "Evidence photos", settings.showEducationEvidence),
  ].join("");

  return renderSettingsGroup("Education", `
    ${renderToggle("showEducation", "Show education section", settings.showEducation)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showEducation">
      <label>Education section heading<input name="educationHeading" value="${escapeHtml(settings.educationHeading)}" maxlength="80" /></label>
      ${renderVisualRadioPicker("educationLayout", "Education layout", [["timeline", "Timeline"], ["cards", "Cards"], ["compact", "Compact"]], settings.educationLayout)}
      <div class="experience-visibility [display:grid] [gap:8px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff]">
        <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400]">Show in education entries</span>
        ${visibilityToggles}
      </div>
    </div>
  `);
}

function renderHobbiesSettings(settings: Settings): string {
  return renderSettingsGroup("Hobbies", `
    ${renderToggle("showHobbies", "Show hobbies section", settings.showHobbies)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showHobbies">
      <label>Hobbies section heading<input name="hobbiesHeading" value="${escapeHtml(settings.hobbiesHeading)}" maxlength="80" /></label>
      <label>About hobbies<textarea name="hobbiesDescription" rows="3" placeholder="A short introduction to your interests">${escapeHtml(settings.hobbiesDescription)}</textarea></label>
      ${renderVisualRadioPicker("hobbiesLayout", "Hobby display style", [
        ["cards", "Cards"],
        ["gallery", "Gallery cards"],
        ["compact", "Compact"],
        ["alternating", "Alternating image and text"],
        ["masonry", "Pinterest-style media gallery"],
      ], settings.hobbiesLayout)}
      <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">Masonry is a media-only gallery; the other styles can show each hobby's name and description.</p>
      <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="hobbiesLayout:cards,gallery,compact,alternating">
        ${renderToggle("showHobbyNames", "Show hobby names", settings.showHobbyNames)}
        ${renderToggle("showHobbyDescriptions", "Show hobby descriptions", settings.showHobbyDescriptions)}
        ${renderToggle("showHobbyImages", "Show hobby images and videos", settings.showHobbyImages)}
      </div>
    </div>
  `);
}

function renderCertificationSettings(settings: Settings): string {
  return renderSettingsGroup("Certifications", `
    ${renderToggle("showCertifications", "Show certifications", settings.showCertifications)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showCertifications">
      <label>Certifications section heading<input name="certificationsHeading" value="${escapeHtml(settings.certificationsHeading)}" maxlength="80" /></label>
      ${renderVisualRadioPicker("certificationsLayout", "Certification layout", [["cards", "Cards"], ["timeline", "Timeline"], ["compact", "Compact"]], settings.certificationsLayout)}
      <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">Timeline aligns dates beside each certificate; compact uses a denser list.</p>
      ${renderToggle("showCertificationDates", "Show certification dates", settings.showCertificationDates)}
      ${renderToggle("showCertificationIssuer", "Show certification issuers", settings.showCertificationIssuer)}
      ${renderToggle("showCertificationDescription", "Show certification descriptions", settings.showCertificationDescription)}
      ${renderToggle("showCertificationImages", "Show certification evidence images", settings.showCertificationImages)}
    </div>
  `);
}

// render homepage project display and featured-work options.
function renderProjectSettings(portfolio: Portfolio): string {
  const { settings } = portfolio;
  const projectColumns = [1, 2, 3, 4, 5].map((count) => `
    <option value="${count}" ${settings.projectColumns === count ? "selected" : ""}>${count} ${count === 1 ? "project" : "projects"}</option>
  `).join("");

  return renderSettingsGroup("Projects", `
    ${renderToggle("showProjects", "Show projects on the homepage", settings.showProjects)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showProjects">
      <label>
        Projects section heading
        <input name="projectSectionHeading" value="${escapeHtml(settings.projectSectionHeading)}" maxlength="80" />
      </label>
      ${renderVisualRadioPicker("homeProjectDisplay", "Homepage project display", [
        ["featured-expanded", "Featured expanded"],
        ["featured-gallery", "Featured gallery"],
        ["all-gallery", "All projects gallery"],
      ], settings.homeProjectDisplay)}
      <details class="[display:grid] [gap:14px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
        <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Project card display and hover</summary>
        <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">Text-on-hover hides the title and summary until hover or keyboard focus. Project details on hover adds the description over the selected card area.</p>
        <label>Additional project-card effect<select name="cardHoverEffect">${(["none", "zoom", "glow"] as const).map((effect) => `<option value="${effect}" ${settings.cardHoverEffect === effect ? "selected" : ""}>${effect === "zoom" ? "Zoom image" : effect === "glow" ? "Accent glow" : "None"}</option>`).join("")}</select></label>
        <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">This controls image zoom or glow. Use the movement and shadow toggles below for those effects.</p>
        ${renderToggle("showProjectBanners", "Show project banner images", settings.showProjectBanners)}
        ${renderToggle("showProjectDates", "Show project dates", settings.showProjectDates)}
        ${renderToggle("showProjectTags", "Show project tags", settings.showProjectTags)}
        ${renderToggle("showProjectLinksOnHomepage", "Show project link buttons on the homepage", settings.showProjectLinksOnHomepage)}
        ${renderToggle("projectCardTextOnHover", "Show card text only on hover", settings.projectCardTextOnHover)}
        ${renderToggle("projectCardShadow", "Show a shadow on project cards", settings.projectCardShadow)}
        ${renderToggle("projectHoverLift", "Move project cards slightly on hover", settings.projectHoverLift)}
        ${renderToggle("projectHoverTint", "Tint project covers on hover", settings.projectHoverTint)}
        ${renderToggle("showProjectHover", "Show project details on hover", settings.showProjectHover)}
        <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showProjectHover">
          <label>Show project details over<select name="projectHoverInfoPosition">${renderSelectOptions(["media", "text"], settings.projectHoverInfoPosition)}</select></label>
        </div>
        ${renderToggle("showProjectReadButton", "Show a read-more button on project cards", settings.showProjectReadButton)}
        ${renderToggle("showProjectVideoOnHover", "Autoplay the project's YouTube preview on hover", settings.showProjectVideoOnHover)}
      </details>
      <details class="[display:grid] [gap:14px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
        <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Featured project layout</summary>
        ${renderVisualRadioPicker("featuredProjectLayout", "Featured project layout", [
          ["stacked", "Image above"],
          ["cover-left", "Image left"],
          ["cover-right", "Image right"],
        ], settings.featuredProjectLayout)}
        <label>Text alignment<select name="featuredProjectTextAlignment">${renderSelectOptions(["left", "center", "right"], settings.featuredProjectTextAlignment)}</select></label>
      </details>
      <label>Projects per row<select name="projectColumns">${projectColumns}</select></label>
    </div>
  `);
}

// render category visibility and navigation options.
function renderCategorySettings(settings: Settings): string {
  return renderSettingsGroup("Categories", `
    ${renderToggle("showCategories", "Show categories on the homepage", settings.showCategories)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showCategories">
      ${renderCategoryLayoutPicker(settings.homeCategoryDisplay)}
      <label>
        Categories section heading
        <input name="categorySectionHeading" value="${escapeHtml(settings.categorySectionHeading)}" maxlength="80" />
      </label>
      ${renderToggle("showCategoryBanners", "Show category banner images", settings.showCategoryBanners)}
      ${renderToggle("homeCategoryBackground", "Show background cards for categories", settings.homeCategoryBackground)}
      ${renderToggle("showHomeCategorySummary", "Show category summaries", settings.showHomeCategorySummary)}
      ${renderToggle("showHomeCategoryTags", "Show category tags", settings.showHomeCategoryTags)}
      ${renderToggle("showCategoryCounts", "Show project counts", settings.showCategoryCounts)}
      <details class="[display:grid] [gap:14px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
        <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Advanced category layout</summary>
        <label class="range-label">Category card height <output data-setting-output="homeCategoryImageHeight">${settings.homeCategoryImageHeight}px</output><input name="homeCategoryImageHeight" type="range" min="120" max="420" step="10" value="${settings.homeCategoryImageHeight}" /></label>
        <label class="range-label">Image width <output data-setting-output="homeCategoryImageWidth">${settings.homeCategoryImageWidth}%</output><input name="homeCategoryImageWidth" type="range" min="20" max="60" step="2" value="${settings.homeCategoryImageWidth}" /></label>
        <label class="range-label">Space between categories <output data-setting-output="homeCategoryGap">${settings.homeCategoryGap}px</output><input name="homeCategoryGap" type="range" min="0" max="32" step="2" value="${settings.homeCategoryGap}" /></label>
      </details>
    </div>
    <details class="[display:grid] [gap:16px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Advanced category options</summary>
      ${renderToggle("includeExperienceEvidenceInCategoryImages", "Include job experience evidence in category images", settings.includeExperienceEvidenceInCategoryImages)}
      ${renderToggle("includeProjectEvidenceInCategoryImages", "Include project evidence in category images", settings.includeProjectEvidenceInCategoryImages)}
      ${renderToggle("showCategoryFeaturedCover", "Featured project cover image", settings.showCategoryFeaturedCover)}
      ${renderToggle("showCategoryFeaturedDescription", "Featured project description", settings.showCategoryFeaturedDescription)}
      ${renderToggle("showCategoryFeaturedStory", "Featured project story and proof", settings.showCategoryFeaturedStory)}
      ${renderToggle("showCategoryFeaturedDates", "Featured project dates", settings.showCategoryFeaturedDates)}
      ${renderToggle("showCategoryFeaturedTags", "Featured project tags", settings.showCategoryFeaturedTags)}
      <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
        Category page section spacing
        <output>${settings.categoryPageSpacing}px</output>
        <input name="categoryPageSpacing" type="range" min="16" max="120" step="4" value="${settings.categoryPageSpacing}" />
      </label>
    </details>
    ${renderToggle("showCategoryTags", "Show tags and skills on category pages", settings.showCategoryTags)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showCategoryTags">
      <label>
        Category tags heading
        <input name="categoryTagsHeading" value="${escapeHtml(settings.categoryTagsHeading)}" maxlength="60" />
      </label>
    </div>
    <label>
      Featured work heading
      <input name="featuredWorkHeading" value="${escapeHtml(settings.featuredWorkHeading)}" maxlength="80" />
    </label>
    <label>
      Project gallery heading
      <input name="categoryGalleryHeading" value="${escapeHtml(settings.categoryGalleryHeading)}" maxlength="80" />
    </label>
  `);
}

// render footer layout, links, and contact options.
function renderFooterSettings(settings: Settings): string {
  const layouts = [
    ["full-width", "Full width", "Open, edge-to-edge content"],
    ["floating", "Floating", "A contained footer panel"],
    ["rounded", "Rounded", "A soft, rounded panel"],
  ] as const;
  const layoutOptions = layouts.map(([value, label, description]) => `
    <label class="footer-layout-choice ${settings.footerLayout === value ? "selected" : ""} ${editorStyles.footerLayoutChoiceClasses}">
      <input type="radio" name="footerLayout" value="${value}" ${settings.footerLayout === value ? "checked" : ""} />
      <span class="footer-layout-preview footer-layout-preview-${value}" aria-hidden="true"><i></i><i></i><i></i></span>
      <b>${label}</b>
      <small>${description}</small>
    </label>
  `).join("");
  const columnOptions = [2, 3, 4].map((count) => `
    <option value="${count}" ${settings.footerColumns === count ? "selected" : ""}>${count} ${count === 1 ? "column" : "columns"}</option>
  `).join("");

  return renderSettingsGroup("Footer", `
    ${renderAlignmentControl("footerAlignment", "Footer text alignment", settings.footerAlignment)}
    <fieldset class="${editorStyles.footerLayoutPickerClasses}">
      <legend>Footer layout</legend>
      <div>${layoutOptions}</div>
    </fieldset>
    <label>
      Footer content flow
      <select name="footerDirection">
        <option value="row" ${settings.footerDirection === "row" ? "selected" : ""}>Rows — items sit next to each other</option>
        <option value="columns" ${settings.footerDirection === "columns" ? "selected" : ""}>Columns — items stack in columns</option>
      </select>
    </label>
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="footerDirection:columns">
      <label>Content columns<select name="footerColumns">${columnOptions}</select></label>
    </div>
    <details class="[display:grid] [gap:16px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:8px] [background:#fff]">
      <summary class="[cursor:pointer] [font-size:11px] [font-weight:600]">Advanced footer options</summary>
      ${renderToggle("useCustomFooterRadius", "Use custom footer corner rounding", settings.useCustomFooterRadius)}
      <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="useCustomFooterRadius">
        <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
          Footer corner rounding
          <output>${settings.footerRadius}px</output>
          <input name="footerRadius" type="range" min="0" max="48" step="2" value="${settings.footerRadius}" />
        </label>
      </div>
    </details>
    ${renderToggle("showFooterQuickLinks", "Show quick links", settings.showFooterQuickLinks)}
    ${renderToggle("showFooterCategories", "Show category links", settings.showFooterCategories)}
    ${renderToggle("showFooterQuote", "Show a quote", settings.showFooterQuote)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showFooterQuote">
      <label>
        Footer quote
        <textarea name="footerQuote" rows="2" placeholder="A short line you would like to leave visitors with">${escapeHtml(settings.footerQuote)}</textarea>
      </label>
    </div>
    ${renderToggle("showFooterContact", "Show contact details", settings.showFooterContact)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showFooterContact">
      <label>
        Contact label
        <input name="footerContactText" value="${escapeHtml(settings.footerContactText)}" maxlength="60" />
      </label>
      <label>
        Additional contact details
        <textarea name="footerContactDetails" rows="2" placeholder="Anything else visitors should know">${escapeHtml(settings.footerContactDetails)}</textarea>
      </label>
    </div>
    ${renderToggle("showFooterBranding", "Show creator credit", settings.showFooterBranding)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showFooterBranding">
      <label>
        Credit text
        <input name="footerCreditText" value="${escapeHtml(settings.footerCreditText)}" maxlength="80" placeholder="Made by ..." />
      </label>
    </div>
    ${renderToggle("showSocialLinksInFooter", "Show social links in footer", settings.showSocialLinksInFooter)}
    ${renderToggle("showResumeInFooter", "Show resume button in footer", settings.showResumeInFooter)}
  `);
}

function renderSelectOptions(options: readonly string[], selected: string): string {
  return options.map((option) => `
    <option value="${option}" ${selected === option ? "selected" : ""}>
      ${option[0]!.toUpperCase() + option.slice(1)}
    </option>
  `).join("");
}

function renderAlignmentControl(name: keyof Settings, label: string, value: TextAlignment): string {
  return `
    <label>
      ${label}
      <select name="${name}">
        ${renderSelectOptions(["left", "center", "right"], value)}
      </select>
    </label>
  `;
}

// wrap a set of setttings in a collapsible section
function renderSettingsGroup(title: string, content: string, open = false): string {
  return `
    <details class="settings-section [display:block] [padding-bottom:18px] [border-bottom:1px_solid_var(--line)]" ${open ? "open" : ""}>
      <summary class="${editorStyles.sectionTitleClasses}">
        <h2>${title}</h2>
        <i aria-hidden="true"></i>
      </summary>
      <div class="settings-section-content [display:grid] [gap:18px] [padding-top:16px]">
        ${content}
      </div>
    </details>
  `;
}

// render a standard on/off setting.
function renderToggle(name: keyof Settings, label: string, checked: boolean): string {
  return `
    <label class="checkbox-setting [display:flex] [align-items:center] [gap:8px] [&_input]:[width:15px] [&_input]:[min-height:15px] [&_input]:[accent-color:var(--accent)]">
      <input name="${name}" type="checkbox" ${checked ? "checked" : ""} />
      ${label}
    </label>
  `;
}

// show controls for positioning an uploaded image
function renderImagePositionControl(name: string, label: string, x: number, y: number, image = ""): string {
  const imageStyle = image ? `background-image:url('${escapeHtml(image)}')` : "";
  return `
    <div class="${formStyles.imagePositionControlClasses}">
      <span>${label}</span>
      <div class="image-position-preview [width:100%] [height:118px] [grid-column:1_/_-1] [border-radius:5px] [background-color:#f0eeeb] [background-repeat:no-repeat] [background-size:cover]" data-image-position-preview style="${imageStyle};background-position:${x}% ${y}%"></div>
      <label>
        Horizontal
        <output data-position-value="${name}X">${x}%</output>
        <input name="${name}X" type="range" min="0" max="100" step="1" value="${x}" />
      </label>
      <label>
        Vertical
        <output data-position-value="${name}Y">${y}%</output>
        <input name="${name}Y" type="range" min="0" max="100" step="1" value="${y}" />
      </label>
    </div>
  `;
}

// list the fonts available in the settings form
function renderFontOptions(selected: Settings["bodyFont"]): string {
  const fonts = [
    ["sans", "Sans serif"],
    ["serif", "Serif"],
    ["mono", "Monospace"],
    ["comfortaa", "Comfortaa"],
    ["courier-new", "Courier New"],
    ["comic-sans-ms", "Comic Sans MS"],
    ["amatic-sc", "Amatic SC"],
  ] as const;

  return fonts
    .map(([value, label]) => `
      <option value="${value}" ${selected === value ? "selected" : ""}>
        ${label}
      </option>
    `)
    .join("");
}

// collect the saved appearance and profile settings from the form
export function collectSettings(form: HTMLFormElement, settings: Settings): Settings {
  const data = new FormData(form);
  const checkboxValue = (name: string, fallback: boolean): boolean =>
    form.querySelector(`[name="${name}"]`) ? data.get(name) === "on" : fallback;
  const selectedFeaturedIds = data.getAll("homeFeaturedProjectIds").map(String);
  const selectedFeaturedIdSet = new Set(selectedFeaturedIds);
  const hasFeaturedProjectControls = form.querySelector('[name="homeFeaturedProjectIds"]') !== null;
  const homeFeaturedProjectIds = hasFeaturedProjectControls
    ? [
      ...settings.homeFeaturedProjectIds.filter((id) => selectedFeaturedIdSet.has(id)),
      ...selectedFeaturedIds.filter((id) => !settings.homeFeaturedProjectIds.includes(id)),
    ]
    : settings.homeFeaturedProjectIds;

  return {
    ...settings,
    title: String(data.get("title") || settings.title).trim(),
    portfolioPath: settings.portfolioPath,
    subtitle: String(data.get("heroDescription") || "").trim(),
    heroEyebrow: String(data.get("heroEyebrow") || "").trim(),
    showHeroEyebrow: data.get("showHeroEyebrow") === "on",
    heroTitle: String(data.get("heroTitle") || "").trim(),
    showHeroTitle: data.get("showHeroTitle") === "on",
    heroDescription: String(data.get("heroDescription") || "").trim(),
    showHeroDescription: data.get("showHeroDescription") === "on",
    aboutTitle: String(data.get("aboutTitle") || "").trim(),
    showAboutHeading: Boolean(String(data.get("aboutTitle") ?? "").trim()),
    aboutText: String(data.get("aboutText") || "").trim(),
    homepageAboutQuote: String(data.get("homepageAboutQuote") ?? "").trim(),
    homepageAboutQuoteAttribution: String(data.get("homepageAboutQuoteAttribution") ?? "").trim(),
    showHomepageBanner: data.get("showHomepageBanner") === "on",
    homepageBanner: data.get("removeHomepageBanner") === "on" ? "" : String(data.get("homepageBannerStored") || settings.homepageBanner),
    homepageBannerHeight: Number(data.get("homepageBannerHeight") || settings.homepageBannerHeight),
    homepageBannerPositionX: Number(data.get("homepageBannerPositionX") ?? settings.homepageBannerPositionX),
    homepageBannerPositionY: Number(data.get("homepageBannerPositionY") ?? settings.homepageBannerPositionY),
    showAbout: data.get("showAbout") === "on",
    showAboutImage: data.get("showAboutImage") === "on",
    aboutTextAlignment: String(data.get("aboutTextAlignment") || settings.aboutTextAlignment) as Settings["aboutTextAlignment"],
    aboutReadMoreStyle: String(data.get("aboutReadMoreStyle") || settings.aboutReadMoreStyle) as Settings["aboutReadMoreStyle"],
    aboutSkillLayout: String(data.get("aboutSkillLayout") || settings.aboutSkillLayout) as Settings["aboutSkillLayout"],
    aboutLanguageLayout: String(data.get("aboutLanguageLayout") || settings.aboutLanguageLayout) as Settings["aboutLanguageLayout"],
    aboutHobbyLayout: String(data.get("aboutHobbyLayout") || settings.aboutHobbyLayout) as Settings["aboutHobbyLayout"],
    aboutPageLayout: String(data.get("aboutPageLayout") || settings.aboutPageLayout) as Settings["aboutPageLayout"],
    homepageAboutLayout: String(data.get("homepageAboutLayout") || settings.homepageAboutLayout) as Settings["homepageAboutLayout"],
    homepageAboutBackground: String(data.get("homepageAboutBackground") || settings.homepageAboutBackground) as Settings["homepageAboutBackground"],
    homepageAboutColumns: Number(data.get("homepageAboutColumns") || settings.homepageAboutColumns) as Settings["homepageAboutColumns"],
    homepageAboutPortraitWidth: Number(data.get("homepageAboutPortraitWidth") ?? settings.homepageAboutPortraitWidth),
    homepageAboutMinHeight: Number(data.get("homepageAboutMinHeight") ?? settings.homepageAboutMinHeight),
    homepageAboutTextMaxHeight: Number(data.get("homepageAboutTextMaxHeight") ?? settings.homepageAboutTextMaxHeight),
    homepageAboutSkillDisplay: String(data.get("homepageAboutSkillDisplay") || settings.homepageAboutSkillDisplay) as Settings["homepageAboutSkillDisplay"],
    homepageAboutSkillShowProficiency: checkboxValue("homepageAboutSkillShowProficiency", settings.homepageAboutSkillShowProficiency),
    homepageAboutSkillBubbleColor: String(data.get("homepageAboutSkillBubbleColor") || settings.homepageAboutSkillBubbleColor) as Settings["homepageAboutSkillBubbleColor"],
    homepageAboutSkillGap: Number(data.get("homepageAboutSkillGap") ?? settings.homepageAboutSkillGap),
    homepageSkillGrouping: String(data.get("homepageSkillGrouping") || settings.homepageSkillGrouping) as Settings["homepageSkillGrouping"],
    showLanguagesInAbout: checkboxValue("showLanguagesInAbout", settings.showLanguagesInAbout),
    homepageAboutLanguageLayout: String(data.get("homepageAboutLanguageLayout") || settings.homepageAboutLanguageLayout) as Settings["homepageAboutLanguageLayout"],
    flexibleLayout: checkboxValue("flexibleLayout", settings.flexibleLayout),
    showContactPage: checkboxValue("showContactPage", settings.showContactPage),
    contactPageTitle: String(data.get("contactPageTitle") || settings.contactPageTitle).trim(),
    contactPageText: String(data.get("contactPageText") || "").trim(),
    showAboutPageSkills: checkboxValue("showAboutPageSkills", settings.showAboutPageSkills),
    aboutPageSkillGrouping: String(data.get("aboutPageSkillGrouping") || settings.aboutPageSkillGrouping) as Settings["aboutPageSkillGrouping"],
    showAboutPageLanguages: checkboxValue("showAboutPageLanguages", settings.showAboutPageLanguages),
    showHobbyGalleryOnAboutPage: checkboxValue("showHobbyGalleryOnAboutPage", settings.showHobbyGalleryOnAboutPage),
    showSkills: checkboxValue("showSkills", settings.showSkills),
    skills: settings.skills,
    skillsHeading: String(data.get("skillsHeading") ?? settings.skillsHeading).trim(),
    showSkillsHeading: Boolean(String(data.get("skillsHeading") ?? settings.skillsHeading).trim()),
    showCategoryTags: data.get("showCategoryTags") === "on",
    categoryTagsHeading: String(data.get("categoryTagsHeading") || "").trim(),
    showCategoryTagsHeading: Boolean(String(data.get("categoryTagsHeading") ?? "").trim()),
    categoryTagsHeadingAlignment: String(data.get("categoryTagsHeadingAlignment") || settings.categoryTagsHeadingAlignment) as TextAlignment,
    categoryPageSpacing: Number(data.get("categoryPageSpacing") || settings.categoryPageSpacing),
    featuredWorkHeading: String(data.get("featuredWorkHeading") || "").trim(),
    showFeaturedWorkHeading: Boolean(String(data.get("featuredWorkHeading") ?? "").trim()),
    categoryGalleryHeading: String(data.get("categoryGalleryHeading") || "").trim(),
    showCategoryGalleryHeading: Boolean(String(data.get("categoryGalleryHeading") ?? "").trim()),
    categoryGalleryHeadingAlignment: String(data.get("categoryGalleryHeadingAlignment") || settings.categoryGalleryHeadingAlignment) as TextAlignment,
    categorySectionHeading: String(data.get("categorySectionHeading") || "").trim(),
    showCategorySectionHeading: Boolean(String(data.get("categorySectionHeading") ?? "").trim()),
    categorySectionHeadingAlignment: String(data.get("categorySectionHeadingAlignment") || settings.categorySectionHeadingAlignment) as TextAlignment,
    projectSectionHeading: String(data.get("projectSectionHeading") || "").trim(),
    showProjectSectionHeading: Boolean(String(data.get("projectSectionHeading") ?? "").trim()),
    projectSectionHeadingAlignment: String(data.get("projectSectionHeadingAlignment") || settings.projectSectionHeadingAlignment) as TextAlignment,
    aboutHeadingAlignment: String(data.get("aboutHeadingAlignment") || settings.aboutHeadingAlignment) as TextAlignment,
    skillsHeadingAlignment: String(data.get("skillsHeadingAlignment") || settings.skillsHeadingAlignment) as TextAlignment,
    experienceHeadingAlignment: String(data.get("experienceHeadingAlignment") || settings.experienceHeadingAlignment) as TextAlignment,
    featuredWorkHeadingAlignment: String(data.get("featuredWorkHeadingAlignment") || settings.featuredWorkHeadingAlignment) as TextAlignment,
    showExperience: data.get("showExperience") === "on",
    experienceHeading: String(data.get("experienceHeading") || "").trim(),
    showExperienceHeading: Boolean(String(data.get("experienceHeading") ?? "").trim()),
    experience: settings.experience,
    showEducation: data.get("showEducation") === "on",
    education: settings.education,
    educationHeading: String(data.get("educationHeading") || "").trim(),
    showEducationHeading: Boolean(String(data.get("educationHeading") ?? "").trim()),
    educationHeadingAlignment: String(data.get("educationHeadingAlignment") || settings.educationHeadingAlignment) as TextAlignment,
    educationLayout: String(data.get("educationLayout") || settings.educationLayout) as Settings["educationLayout"],
    showEducationDates: data.get("showEducationDates") === "on",
    showEducationOrganization: data.get("showEducationOrganization") === "on",
    showEducationLocation: data.get("showEducationLocation") === "on",
    showEducationDescription: data.get("showEducationDescription") === "on",
    showEducationEvidence: data.get("showEducationEvidence") === "on",
    certifications: settings.certifications,
    showCertifications: data.get("showCertifications") === "on",
    certificationsHeading: String(data.get("certificationsHeading") || settings.certificationsHeading).trim(),
    showCertificationsHeading: Boolean(String(data.get("certificationsHeading") || settings.certificationsHeading).trim()),
    certificationsHeadingAlignment: String(data.get("certificationsHeadingAlignment") || settings.certificationsHeadingAlignment) as TextAlignment,
    certificationsLayout: String(data.get("certificationsLayout") || settings.certificationsLayout) as Settings["certificationsLayout"],
    showCertificationDates: data.get("showCertificationDates") === "on",
    showCertificationIssuer: data.get("showCertificationIssuer") === "on",
    showCertificationDescription: data.get("showCertificationDescription") === "on",
    showCertificationImages: data.get("showCertificationImages") === "on",
    hobbies: settings.hobbies,
    showHobbies: data.get("showHobbies") === "on",
    hobbiesHeading: String(data.get("hobbiesHeading") || "").trim(),
    showHobbiesHeading: Boolean(String(data.get("hobbiesHeading") ?? "").trim()),
    hobbiesHeadingAlignment: String(data.get("hobbiesHeadingAlignment") || settings.hobbiesHeadingAlignment) as TextAlignment,
    hobbiesDescription: String(data.get("hobbiesDescription") || "").trim(),
    hobbiesLayout: String(data.get("hobbiesLayout") || settings.hobbiesLayout) as Settings["hobbiesLayout"],
    showHobbyNames: data.get("showHobbyNames") === "on",
    showHobbyDescriptions: data.get("showHobbyDescriptions") === "on",
    showHobbyImages: data.get("showHobbyImages") === "on",
    includeExperienceEvidenceInCategoryImages: data.get("includeExperienceEvidenceInCategoryImages") === "on",
    includeProjectEvidenceInCategoryImages: data.get("includeProjectEvidenceInCategoryImages") === "on",
    experienceLayout: String(data.get("experienceLayout") || settings.experienceLayout) as Settings["experienceLayout"],
    showExperienceDates: data.get("showExperienceDates") === "on",
    showExperienceOrganization: data.get("showExperienceOrganization") === "on",
    showExperienceLocation: data.get("showExperienceLocation") === "on",
    showExperienceDescription: data.get("showExperienceDescription") === "on",
    showExperienceEvidence: data.get("showExperienceEvidence") === "on",
    homepageLayout: String(data.get("homepageLayout") || settings.homepageLayout) as Settings["homepageLayout"],
    showProfilePicture: data.get("showAboutImage") === "on",
    profilePicture: data.get("removeProfilePicture") === "on" ? "" : String(data.get("profilePictureStored") || settings.profilePicture),
    showCategories: data.get("showCategories") === "on",
    homeCategoryDisplay: String(data.get("homeCategoryDisplay") || settings.homeCategoryDisplay) as Settings["homeCategoryDisplay"],
    homeCategoryBackground: data.get("homeCategoryBackground") === "on",
    homeCategoryImageHeight: Number(data.get("homeCategoryImageHeight") ?? settings.homeCategoryImageHeight),
    homeCategoryImageWidth: Number(data.get("homeCategoryImageWidth") ?? settings.homeCategoryImageWidth),
    homeCategoryGap: Number(data.get("homeCategoryGap") ?? settings.homeCategoryGap),
    showCategoryBanners: data.get("showCategoryBanners") === "on",
    showHomeCategorySummary: data.get("showHomeCategorySummary") === "on",
    showHomeCategoryTags: data.get("showHomeCategoryTags") === "on",
    showProjects: data.get("showProjects") === "on",
    showProjectBanners: data.get("showProjectBanners") === "on",
    showProjectLinksOnHomepage: data.get("showProjectLinksOnHomepage") === "on",
    showProjectVideoOnHover: data.get("showProjectVideoOnHover") === "on",
    homeProjectDisplay: String(data.get("homeProjectDisplay") || settings.homeProjectDisplay) as Settings["homeProjectDisplay"],
    homeFeaturedProjectIds,
    featuredProjectLayout: String(data.get("featuredProjectLayout") || settings.featuredProjectLayout) as Settings["featuredProjectLayout"],
    featuredProjectTextAlignment: String(data.get("featuredProjectTextAlignment") || settings.featuredProjectTextAlignment) as TextAlignment,
    showProjectDates: data.get("showProjectDates") === "on",
    projectDateFormat: String(data.get("projectDateFormat") || settings.projectDateFormat) as Settings["projectDateFormat"],
    showProjectTags: data.get("showProjectTags") === "on",
    showCategoryFeaturedCover: data.get("showCategoryFeaturedCover") === "on",
    showCategoryFeaturedDescription: data.get("showCategoryFeaturedDescription") === "on",
    showCategoryFeaturedStory: data.get("showCategoryFeaturedStory") === "on",
    showCategoryFeaturedDates: data.get("showCategoryFeaturedDates") === "on",
    showCategoryFeaturedTags: data.get("showCategoryFeaturedTags") === "on",
    showCategoryCounts: data.get("showCategoryCounts") === "on",
    showSubcategoriesInNav: data.get("showSubcategoriesInNav") === "on",
    navShowHome: data.get("navShowHome") === "on",
    navShowAbout: data.get("navShowAbout") === "on",
    navShowCategories: data.get("navShowCategories") === "on",
    showContact: data.get("showContact") === "on",
    contactEmail: settings.contactEmail,
    contactCity: String(data.get("contactCity") || settings.contactCity).trim(),
    contactPhone: String(data.get("contactPhone") || settings.contactPhone).trim(),
    showFooterBranding: data.get("showFooterBranding") === "on",
    showFooterCategories: data.get("showFooterCategories") === "on",
    showFooterQuickLinks: data.get("showFooterQuickLinks") === "on",
    showFooterQuote: data.get("showFooterQuote") === "on",
    footerQuote: String(data.get("footerQuote") || "").trim(),
    showFooterContact: data.get("showFooterContact") === "on",
    footerContactText: String(data.get("footerContactText") || "").trim(),
    footerContactDetails: String(data.get("footerContactDetails") || "").trim(),
    footerCreditText: String(data.get("footerCreditText") || "").trim(),
    footerLayout: String(data.get("footerLayout") || settings.footerLayout) as Settings["footerLayout"],
    footerAlignment: String(data.get("footerAlignment") || settings.footerAlignment) as TextAlignment,
    footerColumns: Number(data.get("footerColumns") || settings.footerColumns) as Settings["footerColumns"],
    footerDirection: String(data.get("footerDirection") || settings.footerDirection) as Settings["footerDirection"],
    useCustomFooterRadius: data.get("useCustomFooterRadius") === "on",
    footerRadius: Number(data.get("footerRadius") ?? settings.footerRadius),
    bodyFont: String(data.get("bodyFont") || settings.bodyFont) as Settings["bodyFont"],
    headingFont: String(data.get("headingFont") || settings.headingFont) as Settings["headingFont"],
    globalHeadingAlignment: String(data.get("globalHeadingAlignment") || settings.globalHeadingAlignment) as TextAlignment,
    useSectionAlignmentOverrides: data.get("useSectionAlignmentOverrides") === "on",
    density: String(data.get("density") || settings.density) as Settings["density"],
    homeSectionOrder: String(data.get("homeSectionOrder") || settings.homeSectionOrder.join(",")).split(",").filter(Boolean),
    customSections: settings.customSections,
    socialLinks: settings.socialLinks,
    showSocialLinksInAbout: data.get("showSocialLinksInAbout") === "on",
    showSocialLinksOnAboutPage: checkboxValue("showSocialLinksOnAboutPage", settings.showSocialLinksOnAboutPage),
    showSocialLinksInFooter: data.get("showSocialLinksInFooter") === "on",
    resumePdf: settings.resumePdf,
    resumeLabel: settings.resumeLabel,
    showResumeInAbout: data.get("showResumeInAbout") === "on",
    showResumeOnAboutPage: checkboxValue("showResumeOnAboutPage", settings.showResumeOnAboutPage),
    showResumeInFooter: data.get("showResumeInFooter") === "on",
    showContactInAbout: data.get("showContactInAbout") === "on",
    showContactOnAboutPage: checkboxValue("showContactOnAboutPage", settings.showContactOnAboutPage),
    backgroundOverlay: Number(data.get("backgroundOverlay") ?? settings.backgroundOverlay),
    backgroundBlur: Number(data.get("backgroundBlur") ?? settings.backgroundBlur),
    cardHoverEffect: String(data.get("cardHoverEffect") || settings.cardHoverEffect) as Settings["cardHoverEffect"],
    typeScale: Number(data.get("typeScale") || settings.typeScale),
    sectionSpacing: Number(data.get("sectionSpacing") || settings.sectionSpacing),
    projectColumns: Number(data.get("projectColumns") || settings.projectColumns) as Settings["projectColumns"],
    showProjectHover: data.get("showProjectHover") === "on",
    projectHoverLift: data.get("projectHoverLift") === "on",
    projectHoverTint: data.get("projectHoverTint") === "on",
    projectCardShadow: data.get("projectCardShadow") === "on",
    projectCardTextOnHover: data.get("projectCardTextOnHover") === "on",
    projectHoverInfoPosition: String(data.get("projectHoverInfoPosition") || settings.projectHoverInfoPosition) as Settings["projectHoverInfoPosition"],
    showProjectReadButton: data.get("showProjectReadButton") === "on",
    sectionBackgroundMode: String(data.get("sectionBackgroundMode") || settings.sectionBackgroundMode) as Settings["sectionBackgroundMode"],
    showSectionContainers: data.get("sectionBackgroundMode") !== "none",
    sectionContainerOpacity: Number(data.get("sectionContainerOpacity") ?? settings.sectionContainerOpacity),
    projectPopupOpacity: Number(data.get("projectPopupOpacity") ?? settings.projectPopupOpacity),
    projectPopupCoverHeight: Number(data.get("projectPopupCoverHeight") ?? settings.projectPopupCoverHeight),
    heroSpaceAbove: Number(data.get("heroSpaceAbove") ?? settings.heroSpaceAbove),
    heroSpaceBelow: Number(data.get("heroSpaceBelow") ?? settings.heroSpaceBelow),
    heroAlignment: String(data.get("heroAlignment") || settings.heroAlignment) as Settings["heroAlignment"],
    background: String(data.get("background") || settings.background),
    backgroundImage: data.get("removeBackgroundImage") === "on" ? "" : String(data.get("backgroundImageStored") || settings.backgroundImage),
    backgroundImagePositionX: Number(data.get("backgroundImagePositionX") ?? settings.backgroundImagePositionX),
    backgroundImagePositionY: Number(data.get("backgroundImagePositionY") ?? settings.backgroundImagePositionY),
    theme: String(data.get("theme") || settings.theme) as Settings["theme"],
    surface: String(data.get("surface") || settings.surface),
    text: String(data.get("text") || settings.text),
    muted: String(data.get("muted") || settings.muted),
    accent: String(data.get("accent") || settings.accent),
    radius: Number(data.get("radius") || settings.radius),
    border: String(data.get("border") || settings.border) as Settings["border"],
    nav: String(data.get("nav") || settings.nav) as Settings["nav"],
    navHoverBackground: data.get("navHoverBackground") === "on",
    navHoverColor: String(data.get("navHoverColor") || settings.navHoverColor),
    navHoverTextColor: String(data.get("navHoverTextColor") || settings.navHoverTextColor),
    navLinkBackground: String(data.get("navLinkBackground") || settings.navLinkBackground) === "custom"
      ? String(data.get("navLinkBackgroundColor") || settings.navLinkBackground)
      : String(data.get("navLinkBackground") || settings.navLinkBackground),
    navLinkTextColor: String(data.get("navLinkTextColor") || settings.navLinkTextColor),
    navAlignment: String(data.get("navAlignment") || settings.navAlignment) as Settings["navAlignment"],
    navFont: String(data.get("navFont") || settings.navFont) as Settings["navFont"],
    navFontSize: Number(data.get("navFontSize") ?? settings.navFontSize),
    navGap: Number(data.get("navGap") ?? settings.navGap),
    navLinkPaddingX: Number(data.get("navLinkPaddingX") ?? settings.navLinkPaddingX),
    navLinkPaddingY: Number(data.get("navLinkPaddingY") ?? settings.navLinkPaddingY),
    navLinkRadius: Number(data.get("navLinkRadius") ?? settings.navLinkRadius),
    buttonBackground: String(data.get("buttonBackground") || settings.buttonBackground),
    buttonHoverBackground: String(data.get("buttonHoverBackground") || settings.buttonHoverBackground),
    buttonTextColor: String(data.get("buttonTextColor") || settings.buttonTextColor),
    buttonHoverTextColor: String(data.get("buttonHoverTextColor") || settings.buttonHoverTextColor),
    buttonBorderColor: String(data.get("buttonBorderColor") || settings.buttonBorderColor),
    buttonBorderWidth: Number(data.get("buttonBorderWidth") ?? settings.buttonBorderWidth),
    buttonPaddingX: Number(data.get("buttonPaddingX") ?? settings.buttonPaddingX),
    buttonPaddingY: Number(data.get("buttonPaddingY") ?? settings.buttonPaddingY),
    buttonRadius: Number(data.get("buttonRadius") ?? settings.buttonRadius),
    buttonBold: data.get("buttonBold") === "on",
  };
}

export function collectAboutPageSettings(form: HTMLFormElement, settings: Settings): Settings {
  const data = new FormData(form);
  return {
    ...settings,
    aboutPageTitle: String(data.get("aboutPageTitle") ?? "").trim(),
    showAboutPageHeading: data.get("showAboutPageHeading") === "on",
    aboutPageHeadingAlignment: String(data.get("aboutPageHeadingAlignment") || settings.aboutPageHeadingAlignment) as Settings["aboutPageHeadingAlignment"],
    aboutPageSectionHeadingAlignment: String(data.get("aboutPageSectionHeadingAlignment") || settings.aboutPageSectionHeadingAlignment) as Settings["aboutPageSectionHeadingAlignment"],
    aboutPageText: String(data.get("aboutPageText") ?? "").trim(),
    aboutPageQuote: String(data.get("aboutPageQuote") ?? "").trim(),
    aboutPageQuoteAttribution: String(data.get("aboutPageQuoteAttribution") ?? "").trim(),
    showAboutPageIntroduction: data.get("showAboutPageIntroduction") === "on",
    showAboutImageOnAboutPage: data.get("showAboutImageOnAboutPage") === "on",
    aboutPageLayout: String(data.get("aboutPageLayout") || settings.aboutPageLayout) as Settings["aboutPageLayout"],
    aboutTextAlignment: String(data.get("aboutTextAlignment") || settings.aboutTextAlignment) as Settings["aboutTextAlignment"],
    showHobbyGalleryOnAboutPage: data.get("showHobbyGalleryOnAboutPage") === "on",
    aboutPageHobbiesHeading: String(data.get("aboutPageHobbiesHeading") ?? "").trim(),
    aboutHobbyLayout: String(data.get("aboutHobbyLayout") || settings.aboutHobbyLayout) as Settings["aboutHobbyLayout"],
    showSocialLinksOnAboutPage: data.get("showSocialLinksOnAboutPage") === "on",
    showContactOnAboutPage: data.get("showContactOnAboutPage") === "on",
    showResumeOnAboutPage: data.get("showResumeOnAboutPage") === "on",
  };
}

// update the preview as settings are changed.
export function bindSettingsPreview(form: HTMLFormElement, portfolio: Portfolio): void {
  const objectUrls = new WeakMap<File, string>();
  let previewTimer: number | undefined;
  const previewUrl = (file: File | undefined): string | undefined => {
    if (!file) return undefined;
    let url = objectUrls.get(file);
    if (!url) {
      url = URL.createObjectURL(file);
      objectUrls.set(file, url);
    }
    return url;
  };
  const update = () => {
    const data = new FormData(form);
    syncConditionalSettings(form);
    const preview = form.querySelector<HTMLIFrameElement>("[data-live-preview]");
    const settings = collectSettings(form, portfolio.settings);
    const contrastWarning = form.querySelector<HTMLElement>("[data-contrast-warning]");
    if (contrastWarning) {
      const ratios = [
        contrastRatio(settings.text, settings.background),
        contrastRatio(settings.text, settings.surface),
        contrastRatio(settings.muted, settings.surface),
      ];
      const lowContrast = settings.theme === "custom" && ratios.some((ratio) => ratio < 4.5);
      contrastWarning.hidden = !lowContrast;
      contrastWarning.textContent = lowContrast
        ? "Contrast warning: one or more text colors may be difficult to read against the background or cards."
        : "";
    }
    settings.backgroundImage = data.get("removeBackgroundImage") === "on" ? "" : String(data.get("backgroundImageStored") || portfolio.settings.backgroundImage);
    settings.homepageBanner = data.get("removeHomepageBanner") === "on" ? "" : String(data.get("homepageBannerStored") || portfolio.settings.homepageBanner);
    settings.profilePicture = data.get("removeProfilePicture") === "on" ? "" : String(data.get("profilePictureStored") || portfolio.settings.profilePicture);
    settings.profilePicture = previewUrl(form.querySelector<HTMLInputElement>('[name="profilePictureFile"]')?.files?.[0]) ?? settings.profilePicture;
    settings.homepageBanner = previewUrl(form.querySelector<HTMLInputElement>('[name="homepageBannerFile"]')?.files?.[0]) ?? settings.homepageBanner;
    settings.backgroundImage = previewUrl(form.querySelector<HTMLInputElement>('[name="backgroundImageFile"]')?.files?.[0]) ?? settings.backgroundImage;
    for (const [name, image, x, y] of [
      ["homepageBannerPosition", settings.homepageBanner, settings.homepageBannerPositionX, settings.homepageBannerPositionY],
      ["backgroundImagePosition", settings.backgroundImage, settings.backgroundImagePositionX, settings.backgroundImagePositionY],
    ] as const) {
      const positionPreview = form.querySelector<HTMLInputElement>(`[name="${name}X"]`)?.closest(".image-position-control")?.querySelector<HTMLElement>("[data-image-position-preview]");
      if (positionPreview) {
        positionPreview.style.backgroundImage = image ? `url("${image}")` : "none";
        positionPreview.style.backgroundPosition = `${x}% ${y}%`;
      }
    }
    const background = settings.background || starterSettings.background;
    const palette = monochromePalette(background);
    const colors = settings.theme === "custom"
      ? { surface: settings.surface, text: settings.text, muted: settings.muted, accent: settings.accent, button: "#302d29", buttonText: "#fff" }
      : palette;
    if (preview) {
      const markup = renderPortfolioHome({ ...portfolio, settings }, settings.portfolioPath || "preview");
      if (previewTimer !== undefined) window.clearTimeout(previewTimer);
      const documentMarkup = renderPreviewDocument(markup, settings, colors);
      previewTimer = window.setTimeout(() => {
        const scrollTop = preview.contentWindow?.scrollY ?? 0;
        preview.onload = () => {
          preview.contentWindow?.scrollTo(0, scrollTop);
          const previewDocument = preview.contentDocument;
          if (!previewDocument?.body) return;
          previewDocument.addEventListener("click", (clickEvent) => {
            const target = clickEvent.target;
            if (target instanceof Element && target.closest("a")) clickEvent.preventDefault();
          }, true);
          bindPublicProjects(previewDocument.body, () => ({
            ...portfolio,
            settings: collectSettings(form, portfolio.settings),
          }));
          bindPublicNav(previewDocument.body);
        };
        preview.srcdoc = documentMarkup;
        previewTimer = undefined;
      }, 50);
    }
    const swatch = form.querySelector<HTMLElement>(".mono-swatch");
    if (swatch) {
      swatch.style.setProperty("--swatch-background", background);
      swatch.style.setProperty("--swatch-surface", colors.surface);
      swatch.style.setProperty("--swatch-text", colors.text);
    }
    const rangeValue = document.querySelector<HTMLSpanElement>(".range-value");
    if (rangeValue) rangeValue.textContent = `${data.get("radius") || starterSettings.radius}px`;
    const spacingValue = document.querySelector<HTMLSpanElement>(".spacing-value");
    if (spacingValue) spacingValue.textContent = `${data.get("sectionSpacing") || 56}px`;
    const bannerHeightValue = form.querySelector<HTMLSpanElement>(".banner-height-value");
    if (bannerHeightValue) bannerHeightValue.textContent = `${settings.homepageBannerHeight}vh`;
    const heroSpaceAboveValue = form.querySelector<HTMLSpanElement>(".hero-space-above-value");
    if (heroSpaceAboveValue) heroSpaceAboveValue.textContent = `${settings.heroSpaceAbove}px`;
    const heroSpaceBelowValue = form.querySelector<HTMLSpanElement>(".hero-space-below-value");
    if (heroSpaceBelowValue) heroSpaceBelowValue.textContent = `${settings.heroSpaceBelow}px`;
    const popupCoverHeightValue = form.querySelector<HTMLSpanElement>(".popup-cover-height-value");
    if (popupCoverHeightValue) popupCoverHeightValue.textContent = `${settings.projectPopupCoverHeight}px`;
    const containerOpacityValue = form.querySelector<HTMLOutputElement>(".container-opacity-value");
    if (containerOpacityValue) containerOpacityValue.value = `${settings.sectionContainerOpacity}%`;
    const popupOpacityValue = form.querySelector<HTMLOutputElement>(".popup-opacity-value");
    if (popupOpacityValue) popupOpacityValue.value = `${settings.projectPopupOpacity}%`;
    for (const [name, unit] of [
      ["homeCategoryImageHeight", "px"],
      ["homeCategoryImageWidth", "%"],
      ["homeCategoryGap", "px"],
    ] as const) {
      const input = form.querySelector<HTMLInputElement>(`[name="${name}"]`);
      const output = form.querySelector<HTMLOutputElement>(`[data-setting-output="${name}"]`);
      if (input && output) output.value = `${input.value}${unit}`;
    }
    form.querySelectorAll<HTMLInputElement>(".image-position-control input[type='range']").forEach((input) => {
      const output = form.querySelector<HTMLOutputElement>(`[data-position-value="${input.name}"]`);
      if (output) output.value = `${input.value}%`;
    });
    const typeScaleValue = document.querySelector<HTMLSpanElement>(".type-scale-value");
    if (typeScaleValue) typeScaleValue.textContent = `${Math.round(settings.typeScale * 100)}%`;
    form.querySelectorAll<HTMLLabelElement>(".footer-layout-choice").forEach((choice) => {
      choice.classList.toggle("selected", Boolean(choice.querySelector<HTMLInputElement>('input[type="radio"]')?.checked));
    });
    const backgroundValue = form.querySelector<HTMLInputElement>('input[name="background"]')?.nextElementSibling;
    if (backgroundValue) backgroundValue.textContent = background;
    for (const [field, value] of [["profilePicture", settings.profilePicture], ["homepageBanner", settings.homepageBanner], ["backgroundImage", settings.backgroundImage]] as const) {
      form.querySelector<HTMLButtonElement>(`[data-field="${field}"]`)?.classList.toggle("hidden", !value);
    }
  };
  form.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || target.name !== "density" || target.value === "custom") return;
    const presets = {
      compact: { sectionSpacing: 40, categoryPageSpacing: 32, heroSpaceAbove: 55, heroSpaceBelow: 45 },
      balanced: { sectionSpacing: 64, categoryPageSpacing: 48, heroSpaceAbove: 90, heroSpaceBelow: 82 },
      airy: { sectionSpacing: 96, categoryPageSpacing: 76, heroSpaceAbove: 130, heroSpaceBelow: 120 },
    } as const;
    applySettingsValues(form, presets[target.value as keyof typeof presets]);
  });
  form.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (!["sectionSpacing", "categoryPageSpacing", "heroSpaceAbove", "heroSpaceBelow"].includes(target.name)) return;
    const density = form.querySelector<HTMLSelectElement>('[name="density"]');
    if (density) density.value = "custom";
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  update();
}

function contrastRatio(foreground: string, background: string): number {
  const luminance = (color: string): number => {
    const channels = color.match(/[0-9a-f]{2}/gi)?.map((channel) => Number.parseInt(channel, 16) / 255) ?? [];
    if (channels.length !== 3) return 1;
    const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
  };
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function renderPreviewDocument(
  markup: string,
  settings: Settings,
  colors: { surface: string; text: string; muted: string; accent: string; button: string; buttonText: string },
): string {
  const stylesheets = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')]
    .map((link) => `<link rel="stylesheet" href="${escapeHtml(link.href)}" />`)
    .join("");
  const inlineStyles = [...document.querySelectorAll<HTMLStyleElement>("style")]
    .map((style) => `<style>${style.textContent?.replace(/<\/style/gi, "<\\/style") ?? ""}</style>`)
    .join("");
  const stylesheetRules = [...document.styleSheets]
    .filter((sheet) => !sheet.href || new URL(sheet.href, document.baseURI).origin === location.origin)
    .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
    .join("\n")
    .replace(/<\/style/gi, "<\\/style");
  const variables = {
    "--page-bg": settings.background,
    "--surface": colors.surface,
    "--ink": colors.text,
    "--muted": colors.muted,
    "--accent": colors.accent,
    "--button-bg": colors.button,
    "--button-ink": colors.buttonText,
    "--portfolio-button-background": settings.buttonBackground,
    "--portfolio-button-hover-background": settings.buttonHoverBackground,
    "--portfolio-button-text": settings.buttonTextColor,
    "--portfolio-button-hover-text": settings.buttonHoverTextColor,
    "--portfolio-button-border": settings.buttonBorderColor,
    "--portfolio-button-border-width": `${settings.buttonBorderWidth}px`,
    "--portfolio-button-padding-x": `${settings.buttonPaddingX}px`,
    "--portfolio-button-padding-y": `${settings.buttonPaddingY}px`,
    "--portfolio-button-radius": `${settings.buttonRadius}px`,
    "--portfolio-button-font-weight": settings.buttonBold ? "700" : "400",
    "--radius": `${settings.radius}px`,
    "--line-style": settings.border === "none" ? "none" : settings.border,
    "--page-image": settings.backgroundImage ? `url("${settings.backgroundImage}")` : "none",
    "--page-image-position": `${settings.backgroundImagePositionX}% ${settings.backgroundImagePositionY}%`,
    "--background-overlay": `${settings.backgroundOverlay}%`,
    "--background-blur": `${settings.backgroundBlur}px`,
    "--section-container-opacity": `${settings.sectionContainerOpacity}%`,
    "--project-popup-opacity": `${settings.projectPopupOpacity}%`,
    "--section-spacing": `${settings.sectionSpacing}px`,
    "--category-page-spacing": `${settings.categoryPageSpacing}px`,
    "--project-columns": String(settings.projectColumns),
    "--font-body": portfolioFontFamily(settings.bodyFont),
    "--serif": portfolioFontFamily(settings.headingFont),
    "--type-scale": String(settings.typeScale),
    "--banner-height": `${settings.homepageBannerHeight}vh`,
    "--hero-space-above": `${settings.heroSpaceAbove}px`,
    "--hero-space-below": `${settings.heroSpaceBelow}px`,
  };
  const rootStyle = Object.entries(variables).map(([name, value]) => `${name}:${value}`).join(";");
  const bodyClass = settings.sectionBackgroundMode === "none" ? "sections-no-containers" : "";
  return `<!doctype html><html class="${bodyClass}"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><base href="${escapeHtml(document.baseURI)}" />${stylesheets}${inlineStyles}<style>${stylesheetRules}</style><style>html,body{margin:0;min-height:100%;}body{overflow-x:hidden}.live-preview-frame{width:100%;min-width:0}.public-site{min-height:100vh}</style><style>:root{${rootStyle}}</style></head><body><div class="live-preview-frame">${markup}</div></body></html>`;
}

// show or hide settings that depend on another choice.
export function syncConditionalSettings(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>("[data-visible-when]").forEach((group) => {
    const form = group.closest("form");
    const condition = group.dataset.visibleWhen ?? "";
    if (!form) return;
    const visible = condition.split("|").some((expression) => {
      const [field, expectedValues] = expression.split(":", 2);
      if (!field) return false;
      if (field === "image") {
        const file = form.querySelector<HTMLInputElement>(`[name="${expectedValues}File"]`);
        const stored = form.querySelector<HTMLInputElement>(`[name="${expectedValues}Stored"]`);
        const remove = form.querySelector<HTMLInputElement>(`[name="remove${expectedValues?.[0]?.toUpperCase()}${expectedValues?.slice(1)}"]`);
        return Boolean(file?.files?.length || stored?.value) && !remove?.checked;
      }
      const source = form.elements.namedItem(field);
      if (source instanceof HTMLInputElement && source.type === "checkbox") return source.checked;
      if (source instanceof HTMLSelectElement) return expectedValues ? expectedValues.split(",").includes(source.value) : Boolean(source.value);
      if (source instanceof RadioNodeList) {
        const selected = [...source].find((item): item is HTMLInputElement => item instanceof HTMLInputElement && item.checked);
        return expectedValues ? expectedValues.split(",").includes(selected?.value ?? "") : Boolean(selected);
      }
      return false;
    });
    group.hidden = !visible;
  });
}

export function applySettingsValues(form: HTMLFormElement, values: Partial<Settings>): void {
  for (const [name, value] of Object.entries(values)) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement && field.type === "checkbox") {
      field.checked = Array.isArray(value)
        ? value.map(String).includes(field.value)
        : Boolean(value);
    } else if (field instanceof RadioNodeList && field.length > 0) {
      const inputs = [...field].filter((item): item is HTMLInputElement => item instanceof HTMLInputElement);
      if (inputs[0]?.type === "checkbox") {
        const selected = new Set(Array.isArray(value) ? value.map(String) : []);
        inputs.forEach((input) => { input.checked = selected.has(input.value); });
      } else {
        const radio = inputs.find((input) => input.type === "radio" && input.value === String(value));
        if (radio) radio.checked = true;
      }
    }
    else if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
      field.value = Array.isArray(value) ? value.join(", ") : String(value);
    }
  }
  for (const field of ["backgroundImage", "homepageBanner", "profilePicture"] as const) {
    if (!(field in values)) continue;
    const value = values[field] ?? "";
    const stored = form.querySelector<HTMLInputElement>(`[name="${field}Stored"]`);
    const remove = form.querySelector<HTMLInputElement>(`[name="remove${field[0]!.toUpperCase()}${field.slice(1)}"]`);
    const file = form.querySelector<HTMLInputElement>(`[name="${field}File"]`);
    if (stored) stored.value = value;
    if (remove) remove.checked = !value;
    if (file) file.value = "";
    form.querySelector<HTMLButtonElement>(`[data-field="${field}"]`)?.classList.toggle("hidden", !value);
  }
  form.querySelectorAll<HTMLButtonElement>("[data-theme]").forEach((button) => {
    if (values.theme) button.classList.toggle("selected", button.dataset.theme === values.theme);
  });
  for (const [field, dataName, dataAttribute] of [
    ["homepageAboutLayout", "homepageAboutLayout", "homepage-about-layout"],
    ["aboutPageLayout", "aboutPageLayout", "about-page-layout"],
  ] as const) {
    const selected = values[field];
    if (selected === undefined) continue;
    form.querySelectorAll<HTMLButtonElement>(`[data-${dataAttribute}]`).forEach((button) => {
      const isSelected = button.dataset[dataName] === selected;
      button.classList.toggle("selected", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });
  }
  if (values.theme) form.querySelector<HTMLDivElement>(".custom-colors")?.classList.toggle("hidden", values.theme !== "custom");
  syncConditionalSettings(form);
  form.dispatchEvent(new Event("input", { bubbles: true }));
}

// update the selected color theme in the editor
export function updateThemeChoice(theme: Settings["theme"]): void {
  const form = document.querySelector<HTMLFormElement>('[data-form="settings"]');
  if (!form) return;
  form.querySelector<HTMLInputElement>('[name="theme"]')!.value = theme;
  form.querySelectorAll<HTMLButtonElement>("[data-theme]").forEach((button) => button.classList.toggle("selected", button.dataset.theme === theme));
  form.querySelector<HTMLDivElement>(".custom-colors")?.classList.toggle("hidden", theme !== "custom");
  form.dispatchEvent(new Event("input", { bubbles: true }));
}

// update the selected homepage layout in the editor
export function updateLayoutChoice(layout: Settings["homepageLayout"]): void {
  const form = document.querySelector<HTMLFormElement>('[data-form="settings"]');
  if (!form) return;
  form.querySelector<HTMLInputElement>('[name="homepageLayout"]')!.value = layout;
  const alignmentByLayout: Record<Settings["homepageLayout"], Settings["heroAlignment"]> = {
    editorial: "left",
    centered: "center",
    split: "right",
    minimal: "left",
  };
  const alignment = alignmentByLayout[layout];
  const alignmentSelect = form.querySelector<HTMLSelectElement>('[name="heroAlignment"]');
  if (alignmentSelect) alignmentSelect.value = alignment;
  form.querySelectorAll<HTMLButtonElement>("[data-layout]").forEach((button) => {
    const selected = button.dataset.layout === layout;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  form.dispatchEvent(new Event("input", { bubbles: true }));
}

export function updateAboutLayoutChoice(
  field: "homepageAboutLayout" | "aboutPageLayout",
  layout: Settings["homepageAboutLayout"] | Settings["aboutPageLayout"],
): void {
  const form = document.querySelector<HTMLFormElement>('[data-form="settings"]');
  if (!form) return;
  const input = form.querySelector<HTMLInputElement>(`[name="${field}"]`);
  if (!input) return;
  input.value = layout;
  const dataName = field === "homepageAboutLayout" ? "homepageAboutLayout" : "aboutPageLayout";
  const dataAttribute = field === "homepageAboutLayout" ? "homepage-about-layout" : "about-page-layout";
  form.querySelectorAll<HTMLButtonElement>(`[data-${dataAttribute}]`).forEach((button) => {
    const selected = button.dataset[dataName] === layout;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  form.dispatchEvent(new Event("input", { bubbles: true }));
}
