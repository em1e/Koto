import type { Category, Experience, Portfolio } from "../../domain/portfolio";
import { categoryPath, escapeHtml, isCategoryPubliclyVisible } from "../../shared/html";
import { youtubeEmbedUrl } from "../../shared/media";
import {
  experienceLayoutClass,
  cardHoverEffectClass,
  footerColumnClasses,
  footerLayoutClass,
  footerAlignmentClass,
  headingAlignmentClass,
  heroAlignmentClass,
  homepageLayoutClass,
  sectionHeadingAlignment,
  navigationLayoutClasses,
  navigationVariantClass,
} from "../../shared/style-utilities";
import { renderFeaturedProject, renderGalleryCard } from "./projects/project-view";
import { renderCategoryLink, renderPublicNav } from "./shared/public-navigation";
import { hasAboutContact, hasAboutHobbyContent, hasAboutPage } from "./shared/about-page";
import { dateRangeLabel, formatPortfolioDate } from "../../shared/project-date";
import * as commonStyles from "../../shared/styles/common";
import * as publicStyles from "../../shared/styles/public";

// build the portfolio homepage from its saved settings.
export function renderPortfolioHome(portfolio: Portfolio, slug: string): string {
  const { settings } = portfolio;
  const categories = portfolio.categories.filter((category) =>
    !category.parentId && isCategoryPubliclyVisible(category, portfolio.categories),
  );
  const latest = [...portfolio.projects].sort((a, b) =>
    (b.startDate || b.date).localeCompare(a.startDate || a.date),
  );
  const profilePicture = settings.showAboutImage && settings.profilePicture
    ? `
      <img class="${publicStyles.aboutProfilePictureClasses}" src="${escapeHtml(settings.profilePicture)}" alt="${escapeHtml(settings.heroTitle || settings.title)}" />
    `
    : "";
  const homepageBanner = settings.showHomepageBanner && settings.homepageBanner
    ? `
      <div class="${publicStyles.homepageBannerClasses}" style="--banner-height:${settings.homepageBannerHeight}vh;--banner-position-x:${settings.homepageBannerPositionX}%;--banner-position-y:${settings.homepageBannerPositionY}%">
        <img src="${escapeHtml(settings.homepageBanner)}" alt="" />
      </div>
    `
    : "";
  const about = renderAboutSection(portfolio, profilePicture, slug);
  const experienceItems = settings.experience
    .filter((item) => item.role || item.organization)
    .sort((a, b) => (b.startDate || b.endDate).localeCompare(a.startDate || a.endDate));
  const experience = settings.showExperience && experienceItems.length
    ? renderExperienceSection(experienceItems, portfolio)
    : "";
  const educationItems = settings.education
    .filter((item) => item.institution || item.qualification)
    .sort((a, b) => (b.startDate || b.endDate).localeCompare(a.startDate || a.endDate));
  const education = settings.showEducation && educationItems.length
    ? renderEducationSection(educationItems, portfolio)
    : "";
  const hobbyItems = settings.hobbies.filter((item) => item.name);
  const hobbies = settings.showHobbies && hobbyItems.length
    ? renderHobbiesSection(hobbyItems, portfolio)
    : "";
  const certifications = renderCertificationsSection(portfolio);

  const featuredIds = new Set(settings.homeFeaturedProjectIds);
  const homeFeatured = latest.filter((project) => featuredIds.has(project.id));
  const galleryProjects = settings.homeProjectDisplay === "featured-gallery"
    ? homeFeatured
    : settings.homeProjectDisplay === "featured-expanded"
      ? latest.filter((project) => !featuredIds.has(project.id))
      : [...homeFeatured, ...latest.filter((project) => !featuredIds.has(project.id))];
  const featuredWork = settings.homeProjectDisplay === "featured-expanded" && homeFeatured.length
    ? `
      <div class="featured-projects homepage-featured-projects [display:grid] [gap:18px] [margin-bottom:var(--section-spacing,_56px)]">
        ${homeFeatured.map((project, index) => renderFeaturedProject(
          project,
          index,
          settings.showProjectDates,
          settings.showProjectTags,
          settings.projectDateFormat,
          {
            cover: settings.showProjectBanners,
            layout: settings.featuredProjectLayout,
            alignment: settings.featuredProjectTextAlignment,
            showProjectLinks: settings.showProjectLinksOnHomepage,
            linkSettings: settings,
          },
          (project.skillIds ?? []).map((id) => settings.skillCatalog.find((skill) => skill.id === id)?.name).filter((name): name is string => Boolean(name)),
        )).join("")}
      </div>
    `
    : "";
  const work = renderWorkSection(portfolio, slug, categories, homeFeatured, galleryProjects, featuredWork);
  const customSections = new Map(settings.customSections.map((section) => [
    `custom:${section.id}`,
    section.title.trim() && section.body.trim()
      ? `<section class="custom-public-section ${publicStyles.experiencePublicClasses}" id="${escapeHtml(section.id)}"><div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(settings.globalHeadingAlignment)}"><div><h2>${escapeHtml(section.title)}</h2></div></div><div class="${publicStyles.experienceContentPanelClasses}"><p>${escapeHtml(section.body)}</p></div></section>`
      : "",
  ]));
  const orderedSections: Record<string, string> = {
    about,
    experience,
    education,
    hobbies,
    certifications,
    work,
  };
  for (const [id, content] of customSections) orderedSections[id] = content;
  const sectionOrder = [...settings.homeSectionOrder];
  for (const id of ["about", "experience", "education", "hobbies", "certifications", "work", ...customSections.keys()]) {
    if (!sectionOrder.includes(id)) sectionOrder.push(id);
  }
  const homepageSections = [...new Set(sectionOrder)].map((id) => orderedSections[id] ?? "").join("");

  return `
    <div class="public-site ${settings.flexibleLayout ? "flexible-layout" : ""} section-background-${settings.sectionBackgroundMode} ${cardHoverEffectClass(settings.cardHoverEffect)} ${navigationVariantClass(settings.nav)} ${homepageLayoutClass(settings.homepageLayout)} ${heroAlignmentClass(settings.heroAlignment)} ${navigationLayoutClasses(settings.nav)} ${publicStyles.publicSiteClasses}">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainPortfolioHomeClasses}">
        ${homepageBanner}
        <section class="public-hero ${publicStyles.publicHeroClasses}">
          <div class="${publicStyles.heroCopyClasses}">
            ${settings.showHeroEyebrow ? `<div class="${commonStyles.eyebrowClasses}">${escapeHtml(settings.heroEyebrow)}</div>` : ""}
            ${settings.showHeroTitle ? `<h1>${escapeHtml(settings.heroTitle || settings.title)}</h1>` : ""}
            ${settings.showHeroDescription && (settings.heroDescription || settings.subtitle) ? `<p>${escapeHtml(settings.heroDescription || settings.subtitle)}</p>` : ""}
          </div>
        </section>
        ${homepageSections}
        ${renderPortfolioFooter(portfolio, slug)}
      </main>
      <div id="public-modal"></div>
    </div>
  `;
}

function renderSkillNames(skillIds: string[] | undefined, settings: Portfolio["settings"]): string {
  const skills = (skillIds ?? [])
    .map((id) => settings.skillCatalog.find((skill) => skill.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  return skills.length
    ? `<div class="[display:flex] [flex-wrap:wrap] [gap:5px] [margin-top:8px]">${skills.map((skill) => `<span class="${commonStyles.tagClasses}">${escapeHtml(skill)}</span>`).join("")}</div>`
    : "";
}

// render the introduction, portrait, and optional profile details.
function renderAboutSection(portfolio: Portfolio, profilePicture: string, slug: string): string {
  const { settings } = portfolio;
  const skillCatalog = settings.skillCatalog.length ? settings.skillCatalog : settings.skills.map((name, index) => ({
    id: `legacy-skill-${index}`,
    name,
    proficiency: 3,
    sectionId: "",
  }));
  const homepageSkills = skillCatalog.filter((skill) => {
    const section = settings.skillSections.find((item) => item.id === skill.sectionId);
    return !section || section.showOnHomepage;
  });
  const hasSkills = settings.showSkills && homepageSkills.length > 0;
  const socialLinks = settings.showSocialLinksInAbout && settings.socialLinks.length
    ? `<nav class="[display:flex] [flex-wrap:wrap] [gap:8px_14px] [margin-top:16px]" aria-label="Social links">${settings.socialLinks.map((link) => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label || link.platform)}</a>`).join("")}</nav>`
    : "";
  const resume = settings.showResumeInAbout && settings.resumePdf
    ? `<a class="button quiet [display:inline-flex] [margin-top:12px]" href="${escapeHtml(settings.resumePdf)}" download="${escapeHtml(settings.resumeFilename || "resume.pdf")}">${escapeHtml(settings.resumeLabel || "Download resume")}</a>`
    : "";
  const contact = settings.showContactInAbout ? renderAboutContact(settings) : "";

  const aboutHeading = settings.showAbout && settings.showAboutHeading && settings.aboutTitle.trim()
    ? `
      <div class="${publicStyles.aboutSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.aboutHeadingAlignment))}">
        <div>
          <h2>${escapeHtml(settings.aboutTitle)}</h2>
        </div>
      </div>
    `
    : "";
  const aboutCopy = settings.showAbout
    ? `
      <div class="${publicStyles.aboutCopyClasses}">
        ${profilePicture}
        <div class="${publicStyles.aboutTextClasses}">
          ${settings.aboutText ? `<p>${escapeHtml(settings.aboutText)}</p>` : ""}
          ${renderPortfolioQuote(settings.homepageAboutQuote, settings.homepageAboutQuoteAttribution)}
        </div>
      </div>
    `
    : "";
  const profileExtras = socialLinks || resume || contact
    ? `<div class="about-profile-extras">${socialLinks}${contact}${resume}</div>`
    : "";
  const readMore = hasAboutPage(settings)
    ? `<a class="about-read-more about-read-more-${settings.aboutReadMoreStyle} ${settings.aboutReadMoreStyle === "button" ? "portfolio-button" : ""}" href="/${encodeURIComponent(slug)}/about">Read more about me</a>`
    : "";
  const renderHomepageSkills = (skills: typeof homepageSkills) => {
    const skillItems = skills.map((skill) => settings.homepageAboutSkillDisplay === "proficiency-bars"
      ? `<span class="homepage-skill-proficiency"><b>${escapeHtml(skill.name)}</b>${settings.homepageAboutSkillShowProficiency ? `<small>${skill.proficiency}/5</small>` : ""}<span class="about-skill-meter" role="img" aria-label="${skill.proficiency} out of 5 proficiency"><i style="width:${skill.proficiency * 20}%"></i></span></span>`
      : `<span class="homepage-skill-bubble portfolio-button portfolio-skill-button">${escapeHtml(skill.name)}</span>`).join("");
    return `<div class="${publicStyles.skillsListClasses}">${skillItems}</div>`;
  };
  const skillGroups = settings.homepageSkillGrouping === "sections"
    ? [
      ...settings.skillSections.filter((section) => section.showOnHomepage).map((section) => ({
        name: section.name,
        description: section.description,
        skills: homepageSkills.filter((skill) => skill.sectionId === section.id),
      })),
      {
        name: "Other skills",
        description: "",
        skills: homepageSkills.filter((skill) => !settings.skillSections.some((section) => section.id === skill.sectionId)),
      },
    ].filter((group) => group.skills.length)
    : [{ name: "", description: "", skills: homepageSkills }];
  const skills = hasSkills
    ? `
      <div class="skills-section homepage-about-skills homepage-about-skills-${settings.homepageAboutSkillDisplay} skill-bubbles-${settings.homepageAboutSkillBubbleColor} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.skillsHeadingAlignment))}">
        ${settings.skillsHeading.trim() ? `<span class="${commonStyles.eyebrowClasses}">${escapeHtml(settings.skillsHeading)}</span>` : ""}
        ${skillGroups.map((group) => settings.homepageSkillGrouping === "sections"
          ? `<section class="homepage-skill-group"><div class="homepage-skill-group-heading"><h3>${escapeHtml(group.name || "Other skills")}</h3>${group.description ? `<p>${escapeHtml(group.description)}</p>` : ""}</div>${renderHomepageSkills(group.skills)}</section>`
          : renderHomepageSkills(group.skills)).join("")}
      </div>
    `
    : "";
  const homepageLanguages = settings.showLanguagesInAbout && settings.languages.length
    ? renderHomepageAboutLanguages(settings)
    : "";
  if (!settings.showAbout && !hasSkills && !homepageLanguages && !socialLinks && !resume && !contact) return "";

  return `
    <section class="${publicStyles.aboutSectionClasses} about-text-align-${settings.aboutTextAlignment} homepage-about-layout-${settings.homepageAboutLayout} homepage-about-background-${settings.homepageAboutBackground}" id="about" style="--homepage-about-columns:${settings.homepageAboutColumns};--homepage-about-portrait-width:${settings.homepageAboutPortraitWidth}%;--homepage-about-min-height:${settings.homepageAboutMinHeight}px;--homepage-about-text-height:${settings.homepageAboutTextMaxHeight ? `${settings.homepageAboutTextMaxHeight}px` : "none"};--homepage-about-skill-gap:${settings.homepageAboutSkillGap}px">
      ${aboutHeading}
      <div class="${publicStyles.aboutContentPanelClasses} homepage-about-content">
        ${aboutCopy}
        ${skills}
        ${homepageLanguages}
        ${profileExtras}
        ${readMore}
      </div>
    </section>
  `;
}

export function renderPortfolioAboutPage(portfolio: Portfolio, slug: string): string {
  const { settings } = portfolio;
  const hobbyGallery = renderAboutHobbies(settings);
  const aboutText = settings.showAboutPageIntroduction ? settings.aboutPageText.trim() || settings.aboutText : "";
  const skillsOverview = settings.showAboutPageSkills && settings.skillCatalog.some((skill) => {
    const section = settings.skillSections.find((item) => item.id === skill.sectionId);
    return !section || section.showOnAboutPage;
  })
    ? renderAboutSkills(portfolio, slug)
    : "";
  const languagesOverview = settings.showAboutPageLanguages && settings.languages.length
    ? renderAboutLanguages(settings)
    : "";
  const portrait = settings.showAboutImageOnAboutPage && settings.profilePicture
    ? `<img src="${escapeHtml(settings.profilePicture)}" alt="${escapeHtml(settings.aboutPageTitle)}" class="[max-width:min(100%,_330px)] [max-height:430px] [border-radius:var(--radius)] [object-fit:cover]" />`
    : "";
  const socialLinks = settings.showSocialLinksOnAboutPage && settings.socialLinks.length
    ? `<nav class="[display:flex] [flex-wrap:wrap] [gap:12px] [margin-top:18px]" aria-label="Social links">${settings.socialLinks.map((link) => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label || link.platform)}</a>`).join("")}</nav>`
    : "";
  const contact = settings.showContactOnAboutPage ? renderAboutContact(settings) : "";
  const resume = settings.showResumeOnAboutPage && settings.resumePdf
    ? `<a class="button quiet [display:inline-flex] [margin-top:12px]" href="${escapeHtml(settings.resumePdf)}" download="${escapeHtml(settings.resumeFilename || "resume.pdf")}">${escapeHtml(settings.resumeLabel || "Download resume")}</a>`
    : "";
  const quote = renderPortfolioQuote(settings.aboutPageQuote, settings.aboutPageQuoteAttribution);
  const aboutCopy = aboutText.trim() || quote || socialLinks || contact || resume
    ? `<div class="${publicStyles.aboutTextClasses}">${aboutText.split(/\n{2,}/).filter(Boolean).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}${quote}${socialLinks}${contact}${resume}</div>`
    : "";
  const aboutIntroSection = portrait || aboutText.trim() || quote || socialLinks || contact || resume
    ? `<section class="${publicStyles.aboutSectionClasses} about-page-layout-${settings.aboutPageLayout} about-text-align-${settings.aboutTextAlignment}">
        <div class="${publicStyles.aboutContentPanelClasses}">
          ${portrait}
          ${aboutCopy}
        </div>
      </section>`
    : "";
  return `
    <div class="public-site ${settings.flexibleLayout ? "flexible-layout" : ""} about-page-hero about-page-heading-align-${settings.aboutPageHeadingAlignment} section-background-${settings.sectionBackgroundMode} ${cardHoverEffectClass(settings.cardHoverEffect)} ${navigationVariantClass(settings.nav)} ${homepageLayoutClass(settings.homepageLayout)} ${navigationLayoutClasses(settings.nav)} ${publicStyles.publicSiteClasses}">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainPortfolioHomeClasses}">
        <section class="public-hero ${publicStyles.publicHeroClasses}">
          <div class="${publicStyles.heroCopyClasses}">
            <a class="public-back-link [display:inline-block] [margin-bottom:20px] [color:var(--muted)] [font-size:10px] [text-decoration:none]" href="/${encodeURIComponent(slug)}">← Back to portfolio</a>
            ${settings.showAboutPageHeading ? `<h1>${escapeHtml(settings.aboutPageTitle || "About me")}</h1>` : ""}
          </div>
        </section>
        ${aboutIntroSection}
        ${skillsOverview}
        ${languagesOverview}
        ${hobbyGallery}
        ${renderPortfolioFooter(portfolio, slug)}
      </main>
      <div id="public-modal"></div>
    </div>
  `;
}

function renderPortfolioQuote(text: string, attribution: string): string {
  const quote = text.trim();
  if (!quote) return "";
  return `<figure class="portfolio-quote"><blockquote>${escapeHtml(quote)}</blockquote>${attribution.trim() ? `<figcaption>— ${escapeHtml(attribution.trim())}</figcaption>` : ""}</figure>`;
}

export function renderPortfolioContactPage(portfolio: Portfolio, slug: string): string {
  const { settings } = portfolio;
  const details = [
    settings.contactEmail ? `<a href="mailto:${escapeHtml(settings.contactEmail)}">${escapeHtml(settings.contactEmail)}</a>` : "",
    settings.contactPhone ? `<a href="tel:${escapeHtml(settings.contactPhone.replace(/[^\d+]/g, ""))}">${escapeHtml(settings.contactPhone)}</a>` : "",
    settings.contactCity ? `<span>${escapeHtml(settings.contactCity)}</span>` : "",
  ].filter(Boolean);
  const socials = settings.socialLinks.length
    ? `<nav class="contact-page-socials" aria-label="Social links">${settings.socialLinks.map((link) => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label || link.platform)}</a>`).join("")}</nav>`
    : "";
  const contactForm = settings.contactEmail
    ? `<form data-public-contact-form data-contact-email="${escapeHtml(settings.contactEmail)}">
        <label>Your name<input name="name" autocomplete="name" maxlength="100" required /></label>
        <label>Your email<input name="email" type="email" autocomplete="email" maxlength="254" required /></label>
        <label>Message<textarea name="message" rows="6" maxlength="5000" required></textarea></label>
        <button type="submit" class="portfolio-button">Send a message</button>
        <p class="contact-page-mailto-note">This opens your email app to send the message.</p>
      </form>`
    : `<p class="contact-page-no-email">Contact form unavailable. Please use one of the contact links below.</p>`;
  return `
    <div class="public-site ${settings.flexibleLayout ? "flexible-layout" : ""} contact-page section-background-${settings.sectionBackgroundMode} ${cardHoverEffectClass(settings.cardHoverEffect)} ${navigationVariantClass(settings.nav)} ${homepageLayoutClass(settings.homepageLayout)} ${navigationLayoutClasses(settings.nav)} ${publicStyles.publicSiteClasses}">
      ${renderPublicNav(portfolio, slug)}
      <main class="${publicStyles.publicMainPortfolioHomeClasses}">
        <section class="public-hero ${publicStyles.publicHeroClasses}">
          <div class="${publicStyles.heroCopyClasses}">
            <a class="public-back-link [display:inline-block] [margin-bottom:20px] [color:var(--muted)] [font-size:10px] [text-decoration:none]" href="/${encodeURIComponent(slug)}">← Back to portfolio</a>
            <h1>${escapeHtml(settings.contactPageTitle || "Get in touch")}</h1>
            ${settings.contactPageText.trim() ? `<p>${escapeHtml(settings.contactPageText)}</p>` : ""}
          </div>
        </section>
        <section class="contact-page-content ${publicStyles.experiencePublicClasses}" aria-label="Contact information and message form">
          <div class="${publicStyles.experienceContentPanelClasses}">
            <div class="contact-page-details">${details.join("")}${socials}</div>
            ${contactForm}
          </div>
        </section>
        ${renderPortfolioFooter(portfolio, slug)}
      </main>
      <div id="public-modal"></div>
    </div>
  `;
}

function renderAboutContact(settings: Portfolio["settings"]): string {
  if (!hasAboutContact(settings)) return "";
  return `<address class="[display:grid] [gap:5px] [margin-top:14px] [color:var(--muted)] [font-size:10px] [font-style:normal]" aria-label="Contact information">
    ${settings.contactCity ? `<span>${escapeHtml(settings.contactCity)}</span>` : ""}
    ${settings.contactEmail ? `<a href="mailto:${escapeHtml(settings.contactEmail)}">${escapeHtml(settings.contactEmail)}</a>` : ""}
    ${settings.contactPhone ? `<a href="tel:${escapeHtml(settings.contactPhone.replace(/[^\d+]/g, ""))}">${escapeHtml(settings.contactPhone)}</a>` : ""}
  </address>`;
}

function renderAboutLanguages(settings: Portfolio["settings"]): string {
  const proficiencyLabels: Record<Portfolio["settings"]["languages"][number]["proficiency"], string> = {
    A1: "Beginner (A1)",
    A2: "Beginner (A2)",
    B1: "Intermediate (B1)",
    B2: "Intermediate (B2)",
    C1: "Advanced (C1)",
    C2: "Advanced (C2)",
    fluent: "Fluent",
    native: "Native",
    "native-rusty": "Native (rusty)",
  };
  const entries = settings.languages.map((language) => `
    <article class="about-language-entry [display:flex] [justify-content:space-between] [gap:12px] [padding:12px] [border:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)] [border-radius:var(--radius)] [background:color-mix(in_srgb,_var(--surface)_var(--section-container-opacity,_88%),_transparent)]">
      <b>${escapeHtml(language.name)}</b><span class="[color:var(--muted)] [font-size:10px]">${proficiencyLabels[language.proficiency]}</span>
    </article>
  `).join("");
  return `<section class="about-languages about-languages-${settings.aboutLanguageLayout} ${publicStyles.experiencePublicClasses}" id="languages">
    <div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(settings.aboutPageSectionHeadingAlignment)}"><div><h2>${escapeHtml(settings.aboutPageLanguagesHeading || "Languages")}</h2></div></div>
    <div class="${publicStyles.experienceContentPanelClasses} [display:grid] [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_220px),_1fr))] [gap:10px]">${entries}</div>
  </section>`;
}

function renderHomepageAboutLanguages(settings: Portfolio["settings"]): string {
  const proficiencyLabels: Record<Portfolio["settings"]["languages"][number]["proficiency"], string> = {
    A1: "Beginner (A1)",
    A2: "Beginner (A2)",
    B1: "Intermediate (B1)",
    B2: "Intermediate (B2)",
    C1: "Advanced (C1)",
    C2: "Advanced (C2)",
    fluent: "Fluent",
    native: "Native",
    "native-rusty": "Native (rusty)",
  };
  const languages = settings.languages.map((language) => `
    <article class="homepage-about-language">
      <b>${escapeHtml(language.name)}</b><span>${proficiencyLabels[language.proficiency]}</span>
    </article>
  `).join("");
  return `<section class="homepage-about-languages homepage-about-languages-${settings.homepageAboutLanguageLayout}">
    <h3>${escapeHtml(settings.languagesHeading || "Languages")}</h3>
    <div>${languages}</div>
  </section>`;
}

function renderAboutHobbies(settings: Portfolio["settings"]): string {
  if (!hasAboutHobbyContent(settings)) return "";
  const items = settings.hobbies.filter((hobby) =>
    (settings.showHobbyImages && (hobby.images.length > 0 || hobby.videos.length > 0))
    || (settings.aboutHobbyLayout !== "masonry" && (
      (settings.showHobbyNames && Boolean(hobby.name.trim()))
      || (settings.showHobbyDescriptions && Boolean(hobby.description.trim()))
    )),
  );
  const mediaFor = (hobby: Portfolio["settings"]["hobbies"][number]) => [
    ...(settings.showHobbyImages ? hobby.images.map((image) => `<img class="[mb:10px] [width:100%] [break-inside:avoid] [border-radius:var(--radius)] [object-fit:cover]" src="${escapeHtml(image)}" alt="${escapeHtml(hobby.name)}" loading="lazy" />`) : []),
    ...(settings.showHobbyImages ? hobby.videos.map((video) => {
      const url = youtubeEmbedUrl(video);
      return url
        ? `<iframe class="about-hobby-video" src="${escapeHtml(url)}" title="${escapeHtml(hobby.name)} video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
        : "";
    }) : []),
  ].filter(Boolean);
  const heading = `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(settings.aboutPageSectionHeadingAlignment)}"><div><h2>${escapeHtml(settings.aboutPageHobbiesHeading || "Things I enjoy")}</h2></div></div>`;
  const galleryContent = settings.aboutHobbyLayout === "masonry"
    ? `<div class="about-hobby-masonry [columns:3_180px] [column-gap:10px]">${items.flatMap(mediaFor).join("")}</div>`
    : settings.aboutHobbyLayout === "compact"
      ? `<div class="[display:grid] [gap:12px]">${items.map((hobby) => `<article class="[display:flex] [align-items:center] [gap:12px]">${settings.showHobbyImages ? mediaFor(hobby)[0] ?? "" : ""}<div>${settings.showHobbyNames ? `<h3 class="[margin:0] [font-family:var(--serif)] [font-size:16px] [font-weight:500]">${escapeHtml(hobby.name)}</h3>` : ""}${settings.showHobbyDescriptions && hobby.description ? `<p class="[margin:4px_0_0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">${escapeHtml(hobby.description)}</p>` : ""}</div></article>`).join("")}</div>`
      : `<div class="[display:grid] [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_220px),_1fr))] [gap:14px]">${items.map((hobby) => `<article class="[display:grid] [align-content:start] [gap:8px]">${settings.showHobbyImages && (hobby.images.length || hobby.videos.length) ? `<div class="[display:grid] [grid-template-columns:repeat(auto-fit,_minmax(70px,_1fr))] [gap:4px]">${mediaFor(hobby).map((media) => `<div class="about-hobby-media-item">${media}</div>`).join("")}</div>` : ""}${settings.showHobbyNames ? `<h3 class="[margin:0] [font-family:var(--serif)] [font-size:18px] [font-weight:500]">${escapeHtml(hobby.name)}</h3>` : ""}${settings.showHobbyDescriptions && hobby.description ? `<p class="[margin:0] [color:var(--muted)] [font-size:11px] [line-height:1.6]">${escapeHtml(hobby.description)}</p>` : ""}</article>`).join("")}</div>`;
  const intro = settings.hobbiesDescription.trim()
    ? `<p class="hobbies-about-description">${escapeHtml(settings.hobbiesDescription)}</p>`
    : "";
  return `<section class="about-hobby-gallery ${publicStyles.experiencePublicClasses}" id="hobbies">${heading}<div class="${publicStyles.experienceContentPanelClasses}">${intro}${galleryContent}</div></section>`;
}

function renderAboutSkills(portfolio: Portfolio, slug: string): string {
  const { settings } = portfolio;
  const visibleSkills = settings.skillCatalog.filter((skill) => {
    const section = settings.skillSections.find((item) => item.id === skill.sectionId);
    return !section || section.showOnAboutPage;
  });
  const groups = settings.aboutPageSkillGrouping === "sections" && settings.skillSections.length
    ? [
      ...settings.skillSections.filter((section) => section.showOnAboutPage).map((section) => ({
      id: section.id,
      name: section.name,
      description: section.description,
      skills: visibleSkills.filter((skill) => skill.sectionId === section.id),
      })).filter((section) => section.skills.length),
      {
        id: "uncategorized",
        name: "Other skills",
        description: "",
        skills: visibleSkills.filter((skill) => !settings.skillSections.some((section) => section.id === skill.sectionId)),
      },
    ].filter((section) => section.skills.length)
    : [{ id: "all-skills", name: "", description: "", skills: visibleSkills }];
  const cards = groups.map((group) => `
    <section class="[display:grid] [align-content:start] [gap:10px]">
      ${group.name ? `<div><h3 class="[margin:0] [font-family:var(--serif)] [font-size:19px] [font-weight:500]">${escapeHtml(group.name)}</h3>${group.description ? `<p class="[margin:4px_0_0] [color:var(--muted)] [font-size:11px]">${escapeHtml(group.description)}</p>` : ""}</div>` : ""}
      ${group.skills.map((skill) => {
        const projects = portfolio.projects.filter((project) => project.skillIds?.includes(skill.id));
        const roles = settings.experience.filter((experience) => experience.skillIds?.includes(skill.id));
        const education = settings.education.filter((item) => item.skillIds?.includes(skill.id));
        const certifications = settings.certifications.filter((item) => item.skillIds?.includes(skill.id));
        const related = [
          ...projects.map((project) => {
            const category = portfolio.categories.find((item) => project.categoryIds.includes(item.id));
            const href = category ? `/${encodeURIComponent(slug)}/${categoryPath(category.id, portfolio.categories)}` : `/${encodeURIComponent(slug)}#work`;
            return `<a href="${escapeHtml(href)}">${escapeHtml(project.title)}</a>`;
          }),
          ...roles.map((role) => `<span>${escapeHtml(role.role || role.organization)}</span>`),
          ...education.map((item) => `<span>${escapeHtml(item.qualification || item.institution)}</span>`),
          ...certifications.map((item) => `<span>${escapeHtml(item.name)}</span>`),
        ];
        return `<article class="about-skill-card [display:grid] [gap:7px] [padding:12px] [border:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)] [border-radius:var(--radius)] [background:color-mix(in_srgb,_var(--surface)_var(--section-container-opacity,_88%),_transparent)]">
          <div class="[display:flex] [justify-content:space-between] [gap:8px]"><b>${escapeHtml(skill.name)}</b><span class="[color:var(--muted)] [font-size:10px]">${skill.proficiency}/5</span></div>
          <span class="about-skill-meter" role="img" aria-label="${skill.proficiency} out of 5 proficiency"><i style="width:${skill.proficiency * 20}%"></i></span>
          ${related.length ? `<div class="[display:flex] [flex-wrap:wrap] [gap:6px_10px] [font-size:10px]"><span class="[color:var(--muted)]">Related work:</span>${related.join("")}</div>` : ""}
        </article>`;
      }).join("")}
    </section>
  `).join("");
  return `<section class="about-skills-overview about-skills-${settings.aboutSkillLayout} ${publicStyles.experiencePublicClasses}" id="skills">
    <div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(settings.aboutPageSectionHeadingAlignment)}"><div><h2>${escapeHtml(settings.aboutPageSkillsHeading || "Skills")}</h2></div></div>
    <div class="${publicStyles.experienceContentPanelClasses} [display:grid] [grid-template-columns:repeat(auto-fit,_minmax(min(100%,_260px),_1fr))] [gap:18px]">${cards}</div>
  </section>`;
}

// render the experience list in the chosen layout.
function renderExperienceSection(items: Experience[], portfolio: Portfolio): string {
  const { settings } = portfolio;
  const experienceItems = items.map((item) => renderExperienceItem(item, portfolio)).join("");

  return `
    <section class="experience-public ${experienceLayoutClass(settings.experienceLayout)} ${publicStyles.experiencePublicClasses}" id="experience">
      ${settings.showExperienceHeading && settings.experienceHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.experienceHeadingAlignment))}">
        <div>
          <h2>${escapeHtml(settings.experienceHeading)}</h2>
        </div>
      </div>` : ""}
      <div class="${publicStyles.experienceContentPanelClasses}">
        <div class="experience-timeline [display:grid] [.experience-layout-cards_&]:[grid-template-columns:repeat(auto-fit,_minmax(min(100%,_250px),_1fr))] [.experience-layout-cards_&]:[gap:12px]">${experienceItems}</div>
      </div>
    </section>
  `;
}

function renderEducationSection(items: Portfolio["settings"]["education"], portfolio: Portfolio): string {
  const { settings } = portfolio;
  return `
    <section class="experience-public ${experienceLayoutClass(settings.educationLayout)} ${publicStyles.experiencePublicClasses}" id="education">
      ${settings.showEducationHeading && settings.educationHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.educationHeadingAlignment))}"><div><h2>${escapeHtml(settings.educationHeading)}</h2></div></div>` : ""}
      <div class="${publicStyles.experienceContentPanelClasses}">
        <div class="experience-timeline [display:grid] [.experience-layout-cards_&]:[grid-template-columns:repeat(auto-fit,_minmax(min(100%,_250px),_1fr))] [.experience-layout-cards_&]:[gap:12px]">
          ${items.map((item) => {
            const dates = settings.showEducationDates ? dateRangeLabel(item.startDate, item.endDate, settings.projectDateFormat) : "";
            const institution = settings.showEducationOrganization && item.qualification && item.institution ? `<p class="experience-organization [margin:0_0_6px] [color:var(--muted)] [font-size:11px]">${escapeHtml(item.institution)}</p>` : "";
            const location = settings.showEducationLocation && item.location ? `<span>${escapeHtml(item.location)}</span>` : "";
            const description = settings.showEducationDescription && item.description ? `<p class="${publicStyles.experienceDescriptionClasses}">${escapeHtml(item.description)}</p>` : "";
            const skills = renderSkillNames(item.skillIds, settings);
            const evidence = settings.showEducationEvidence && item.evidenceImages.length
              ? `<div class="experience-evidence [display:flex] [flex-wrap:wrap] [gap:9px] [margin-top:12px] [&_img]:[width:110px] [&_img]:[height:85px] [&_img]:[border-radius:5px] [&_img]:[object-fit:cover]">${item.evidenceImages.map((src) => `<img src="${escapeHtml(src)}" alt="" loading="lazy" />`).join("")}</div>`
              : "";
            return `<article class="${publicStyles.experiencePublicItemClasses}"><div class="${publicStyles.experiencePublicMetaClasses}">${dates ? `<span>${escapeHtml(dates)}</span>` : ""}${location}</div><div><h3>${escapeHtml(item.qualification || item.institution)}</h3>${institution}${description}${skills}${evidence}</div></article>`;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderHobbiesSection(items: Portfolio["settings"]["hobbies"], portfolio: Portfolio): string {
  const { settings } = portfolio;
  if (settings.hobbiesLayout === "masonry" && !items.some((item) => item.images.length || item.videos.length)) return "";
  const mediaTiles = (item: Portfolio["settings"]["hobbies"][number], masonry = false): string[] => {
    const showMedia = settings.showHobbyImages || masonry;
    if (!showMedia) return [];
    return [
      ...item.images.map((image) => `<img class="${masonry ? "hobby-masonry-image" : "hobby-card-image"}" src="${escapeHtml(image)}" alt="${escapeHtml(item.name)}" loading="lazy" />`),
      ...item.videos.map((video) => {
        const embedUrl = youtubeEmbedUrl(video);
        return embedUrl
          ? `<iframe class="${masonry ? "hobby-masonry-video" : "hobby-card-video"}" src="${escapeHtml(embedUrl)}" title="${escapeHtml(item.name)} video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
          : "";
      }),
    ].filter(Boolean);
  };
  const renderCardMedia = (item: Portfolio["settings"]["hobbies"][number], height: number) => {
    const tiles = mediaTiles(item);
    return tiles.length
      ? `<div class="hobby-card-media" style="--hobby-media-height:${height}px">${tiles.join("")}</div>`
      : "";
  };
  const masonry = settings.hobbiesLayout === "masonry"
    ? `<div class="hobby-masonry">${items.flatMap((item) => mediaTiles(item, true).map((tile) => `<div class="hobby-masonry-item">${tile}</div>`)).join("")}</div>`
    : "";
  const alternating = settings.hobbiesLayout === "alternating"
    ? `<div class="hobby-alternating-list">${items.map((item) => {
      const media = mediaTiles(item)[0] ?? "";
      return `<article class="hobby-alternating-item ${media ? "has-media" : "text-only"}">${media ? `<div class="hobby-alternating-media">${media}</div>` : ""}<div class="hobby-alternating-copy">${settings.showHobbyNames ? `<h3>${escapeHtml(item.name)}</h3>` : ""}${settings.showHobbyDescriptions && item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}</div></article>`;
    }).join("")}</div>`
    : "";
  const layoutClasses = settings.hobbiesLayout === "gallery"
    ? "[grid-template-columns:repeat(auto-fill,_minmax(min(100%,_260px),_1fr))]"
    : settings.hobbiesLayout === "compact"
      ? "[grid-template-columns:repeat(auto-fill,_minmax(min(100%,_170px),_1fr))]"
      : "[grid-template-columns:repeat(auto-fit,_minmax(min(100%,_190px),_1fr))]";
  const cards = settings.hobbiesLayout !== "alternating" && settings.hobbiesLayout !== "masonry"
    ? `<div class="hobby-card-grid [display:grid] ${layoutClasses} [gap:10px]">${items.map((item) => {
      const mediaHeight = settings.hobbiesLayout === "gallery" ? 190 : settings.hobbiesLayout === "compact" ? 75 : 125;
      return `<article class="hobby-card">${renderCardMedia(item, mediaHeight)}${settings.showHobbyNames || (settings.showHobbyDescriptions && item.description) ? `<div class="hobby-card-copy">${settings.showHobbyNames ? `<h3>${escapeHtml(item.name)}</h3>` : ""}${settings.showHobbyDescriptions && item.description ? `<p>${escapeHtml(item.description)}</p>` : ""}</div>` : ""}</article>`;
    }).join("")}</div>`
    : "";
  return `
    <section class="hobbies-layout-${settings.hobbiesLayout} ${publicStyles.experiencePublicClasses}" id="hobbies">
      ${settings.showHobbiesHeading && settings.hobbiesHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.hobbiesHeadingAlignment))}"><div><h2>${escapeHtml(settings.hobbiesHeading)}</h2></div></div>` : ""}
      <div class="${publicStyles.experienceContentPanelClasses}">
        ${settings.hobbiesDescription.trim() ? `<p class="hobbies-about-description">${escapeHtml(settings.hobbiesDescription)}</p>` : ""}
        ${masonry || alternating || cards}
      </div>
    </section>
  `;
}

export function renderCertificationsSection(portfolio: Portfolio, categoryIds?: ReadonlySet<string>): string {
  const { settings } = portfolio;
  const items = settings.certifications.filter((certification) =>
    !categoryIds || certification.categoryIds.some((id) => categoryIds.has(id)),
  ).sort((a, b) => b.date.localeCompare(a.date));
  if (!settings.showCertifications || !items.length) return "";
  return `
    <section class="experience-public certification-public certification-layout-${settings.certificationsLayout} ${publicStyles.experiencePublicClasses}" id="${categoryIds ? "category-certifications" : "certifications"}">
      ${settings.showCertificationsHeading && settings.certificationsHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.certificationsHeadingAlignment))}"><div><h2>${escapeHtml(settings.certificationsHeading)}</h2></div></div>` : ""}
      <div class="${publicStyles.experienceContentPanelClasses}">
        <div class="certification-list">
          ${items.map((certification) => `
            <article class="certification-card ${publicStyles.experiencePublicItemClasses}">
              <div class="certification-meta ${publicStyles.experiencePublicMetaClasses}">
                ${settings.showCertificationDates && certification.date ? `<time>${escapeHtml(formatPortfolioDate(certification.date, settings.projectDateFormat))}</time>` : ""}
              </div>
              ${settings.showCertificationImages && certification.evidenceImages.length
                ? `<div class="certification-media">${certification.evidenceImages.map((image) => `<img src="${escapeHtml(image)}" alt="${escapeHtml(certification.name)} certificate" loading="lazy" />`).join("")}</div>`
                : ""}
              <div class="certification-copy">
                <h3>${escapeHtml(certification.name)}</h3>
                ${settings.showCertificationIssuer && certification.issuer ? `<p class="experience-organization [margin:0_0_6px] [color:var(--muted)] [font-size:11px]">${escapeHtml(certification.issuer)}</p>` : ""}
                ${settings.showCertificationDescription && certification.description ? `<p class="${publicStyles.experienceDescriptionClasses}">${escapeHtml(certification.description)}</p>` : ""}
                ${renderSkillNames(certification.skillIds, settings)}
                ${certification.evidenceUrl ? `<div class="certification-actions"><a class="portfolio-button" href="${escapeHtml(certification.evidenceUrl)}" target="_blank" rel="noopener noreferrer">View certificate</a></div>` : ""}
              </div>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

// render one experience entry with its enabled details.
function renderExperienceItem(item: Experience, portfolio: Portfolio): string {
  const { settings } = portfolio;
  const dates = settings.showExperienceDates
    ? dateRangeLabel(item.startDate, item.endDate, settings.projectDateFormat)
    : "";
  const location = settings.showExperienceLocation && item.location
    ? `<span>${escapeHtml(item.location)}</span>`
    : "";
  const organization = settings.showExperienceOrganization && item.organization
    ? `<p class="experience-organization [margin:0_0_6px] [color:var(--muted)] [font-size:11px]">${escapeHtml(item.organization)}</p>`
    : "";
  const description = settings.showExperienceDescription && item.description
    ? `<p class="${publicStyles.experienceDescriptionClasses}">${escapeHtml(item.description)}</p>`
    : "";
  const evidence = settings.showExperienceEvidence && item.evidenceImages.length
    ? `
      <div class="experience-evidence [display:flex] [flex-wrap:wrap] [gap:9px] [margin-top:12px] [&_img]:[width:110px] [&_img]:[height:85px] [&_img]:[border-radius:5px] [&_img]:[object-fit:cover] [.experience-layout-compact_.experience-public-item_&]:[display:none]">
        ${item.evidenceImages.map((src) => `
          <img src="${escapeHtml(src)}" alt="" loading="lazy" />
        `).join("")}
      </div>
    `
    : "";
  const skills = renderSkillNames(item.skillIds, settings);

  return `
    <article class="${publicStyles.experiencePublicItemClasses}">
      <div class="${publicStyles.experiencePublicMetaClasses}">
        ${dates ? `<span>${escapeHtml(dates)}</span>` : ""}
        ${location}
      </div>
      <div>
        <h3>${escapeHtml(item.role)}</h3>
        ${organization}
        ${description}
        ${skills}
        ${evidence}
      </div>
    </article>
  `;
}

// render homepage category links and project galleries.
function renderWorkSection(
  portfolio: Portfolio,
  slug: string,
  categories: Category[],
  homeFeatured: Portfolio["projects"],
  galleryProjects: Portfolio["projects"],
  featuredWork: string,
): string {
  const { settings } = portfolio;
  if (!settings.showCategories && !settings.showProjects) return "";

  const categorySection = settings.showCategories && categories.length
    ? `
      ${settings.categorySectionHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.categorySectionHeadingAlignment))}">
        <div>
          <h2>${escapeHtml(settings.categorySectionHeading)}</h2>
        </div>
      </div>` : ""}
      <div class="${publicStyles.contentPanelClasses}">
        <div class="public-category-links [display:grid] [grid-template-columns:minmax(0,_1fr)] [gap:var(--home-category-gap,_14px)] [margin:0]" style="--home-category-gap:${settings.homeCategoryGap}px;--home-category-image-height:${settings.homeCategoryImageHeight}px;--home-category-card-height:${settings.homeCategoryImageHeight}px;--home-category-image-width:${settings.homeCategoryImageWidth}%">
          ${categories.map((category) => renderCategoryLink(category, portfolio, slug)).join("")}
        </div>
      </div>
    `
    : "";
  const projectCount = galleryProjects.length + homeFeatured.length;

  if (projectCount === 0) return "";

  const gallery = galleryProjects.length
    ? `
      <div class="public-gallery ${settings.showProjectHover ? "projects-hover-preview" : ""} ${publicStyles.publicGalleryClasses}">
        ${galleryProjects.map((project, index) => renderGalleryCard(project, portfolio, index, true)).join("")}
      </div>
    `
    : "";
  const projectSection = settings.showProjects
    ? `
      ${settings.projectSectionHeading.trim() ? `<div class="${publicStyles.publicSectionHeadingClasses} ${headingAlignmentClass(sectionHeadingAlignment(settings, settings.projectSectionHeadingAlignment))}">
        <div>
          <h2>${escapeHtml(settings.projectSectionHeading)}</h2>
        </div>
      </div>` : ""}
      ${featuredWork}
      ${settings.homeProjectDisplay === "featured-expanded" && homeFeatured.length && galleryProjects.length
        ? `<h3 class="[margin:0_0_16px] [font-family:var(--serif)] [font-size:22px] [font-weight:500]">More projects</h3>`
        : ""}
      ${gallery}
    `
    : "";

  if (!categorySection && !projectSection) return "";

  return `
    <section class="${publicStyles.publicWorkClasses}" id="work">
      ${categorySection}
      ${categorySection && projectSection ? `<div class="work-section-divider [margin:var(--section-spacing)_0] [border-top:1px_solid_color-mix(in_srgb,_var(--ink)_12%,_transparent)]"></div>` : ""}
      ${projectSection}
    </section>
  `;
}

// render footer content selected in portfolio settings.
export function renderPortfolioFooter(portfolio: Portfolio, slug: string): string {
  const { settings } = portfolio;
  const categories = portfolio.categories.filter((category) =>
    isCategoryPubliclyVisible(category, portfolio.categories),
  );
  const experienceItems = settings.experience.filter((item) => item.role || item.organization);
  const footerLinks = [
    settings.showAbout || settings.showSkills || hasAboutPage(settings)
      ? `<a href="/${encodeURIComponent(slug)}${hasAboutPage(settings) ? "/about" : "#about"}">About</a>`
      : "",
    settings.showExperience && experienceItems.length
      ? `<a href="/${encodeURIComponent(slug)}#experience">Experience</a>`
      : "",
    settings.showEducation && settings.education.length
      ? `<a href="/${encodeURIComponent(slug)}#education">Education</a>`
      : "",
    settings.showHobbies && settings.hobbies.length
      ? `<a href="/${encodeURIComponent(slug)}#hobbies">Hobbies</a>`
      : "",
    settings.showCertifications && settings.certifications.length
      ? `<a href="/${encodeURIComponent(slug)}#certifications">Certifications</a>`
      : "",
    settings.showCategories || settings.showProjects
      ? `<a href="/${encodeURIComponent(slug)}#work">Selected work</a>`
      : "",
  ].filter(Boolean);

  const quote = settings.showFooterQuote && settings.footerQuote
    ? `<p class="footer-quote [grid-column:1_/_-1] [max-width:700px] [margin:0] [color:var(--ink)] [font-family:var(--serif)] [font-size:calc(19px_*_var(--type-scale,_1))] [line-height:1.55]">${escapeHtml(settings.footerQuote)}</p>`
    : "";
  const quickLinks = settings.showFooterQuickLinks && footerLinks.length
    ? `    <nav class="footer-quick-links ${settings.footerDirection === "columns" ? "footer-stacked-links" : "[display:flex] [flex-wrap:wrap]"} [gap:8px_14px]" aria-label="Footer quick links">${footerLinks.join("")}</nav>`
    : "";
  const categoryLinks = settings.showFooterCategories && categories.length
    ? `
      <nav class="footer-category-links ${settings.footerDirection === "columns" ? "footer-stacked-links" : "[display:flex] [flex-wrap:wrap]"} [gap:8px_14px]" aria-label="Footer categories">
        ${categories.map((category) => `
          <a href="/${encodeURIComponent(slug)}/${categoryPath(category.id, categories)}">${escapeHtml(category.name)}</a>
        `).join("")}
      </nav>
    `
    : "";
  const contact = settings.showFooterContact && (
    settings.contactEmail
    || settings.contactCity
    || settings.contactPhone
    || settings.footerContactDetails
  )
    ? `
      <div class="footer-contact-details [display:grid] [align-content:start] [gap:5px] [&_p]:[margin:0] [&_a]:[width:fit-content]">
        ${settings.footerContactText ? `<b>${escapeHtml(settings.footerContactText)}</b>` : ""}
        ${settings.contactCity ? `<span>${escapeHtml(settings.contactCity)}</span>` : ""}
        ${settings.footerContactDetails ? `<p>${escapeHtml(settings.footerContactDetails)}</p>` : ""}
        ${settings.contactEmail ? `<a href="mailto:${escapeHtml(settings.contactEmail)}">${escapeHtml(settings.contactEmail)}</a>` : ""}
        ${settings.contactPhone ? `<a href="tel:${escapeHtml(settings.contactPhone.replace(/[^\d+]/g, ""))}">${escapeHtml(settings.contactPhone)}</a>` : ""}
      </div>
    `
    : "";
  const credit = settings.showFooterBranding && settings.footerCreditText
    ? `<span class="footer-credit">${escapeHtml(settings.footerCreditText)}</span>`
    : "";
  const socialLinks = settings.showSocialLinksInFooter && settings.socialLinks.length
    ? `<nav class="footer-social-links ${settings.footerDirection === "columns" ? "footer-stacked-links" : "[display:flex] [flex-wrap:wrap]"} [gap:8px_14px]" aria-label="Social links">${settings.socialLinks.map((link) => `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.label || link.platform)}</a>`).join("")}</nav>`
    : "";
  const resume = settings.showResumeInFooter && settings.resumePdf
    ? `<a class="button quiet" href="${escapeHtml(settings.resumePdf)}" download="resume.pdf">${escapeHtml(settings.resumeLabel || "Download resume")}</a>`
    : "";

  return `
    <footer class="public-footer ${footerLayoutClass(settings.footerLayout)} ${footerAlignmentClass(settings.footerAlignment)} ${settings.useCustomFooterRadius ? "footer-custom-radius" : ""} ${publicStyles.publicFooterClasses}" style="--footer-radius:${settings.footerRadius}px">
      <div class="${publicStyles.footerContentPanelClasses}">
        <div class="${publicStyles.footerContentInnerClasses} ${settings.footerDirection === "row" ? "footer-content-row" : footerColumnClasses(settings.footerColumns)}">
          ${quote}
          ${quickLinks}
          ${categoryLinks}
          ${contact}
          ${socialLinks}
          ${resume}
          ${credit}
        </div>
      </div>
    </footer>
  `;
}
