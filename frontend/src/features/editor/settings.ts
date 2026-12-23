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

type LayoutTemplate = {
  id: string;
  title: string;
  description: string;
  values: Partial<Settings>;
  selection?: Partial<Settings>;
};

const layoutTemplates: Record<string, LayoutTemplate[]> = {
  homepageAbout: [
    { id: "editorial", title: "Editorial", description: "Portrait, introduction, quote, skills, languages, and profile links.", values: { showAbout: true, showAboutHeading: true, showAboutText: true, showAboutImage: true, showHomepageAboutQuote: true, showSkills: true, showLanguagesInAbout: true, showSocialLinksInAbout: true, showContactInAbout: true, showResumeInAbout: true, homepageAboutLayout: "portrait-left", homepageAboutBackground: "text", homepageAboutColumns: 2, homepageAboutSectionGap: 24, homepageAboutPortraitPlacement: "layout", homepageAboutPortraitWidth: 32, homepageAboutPortraitHeight: 360, homepageAboutPortraitScale: 100, homepageAboutPortraitShape: "original", homepageAboutMinHeight: 280, homepageAboutTextMaxHeight: 0, homepageAboutSkillsBackground: false, homepageAboutSkillsBorder: false, homepageAboutExtrasBackground: true, homepageAboutExtrasBorder: true, homepageAboutExtrasColumns: true, homepageAboutReadMorePlacement: "under-extras", homepageAboutReadMoreCustomStyle: false, homepageAboutReadMoreBackground: "#3f7180", homepageAboutReadMoreTextColor: "#f5f2eb", aboutReadMoreStyle: "link", aboutTextAlignment: "left", aboutHeadingAlignment: "left" }, selection: { homepageAboutLayout: "portrait-left" } },
    { id: "profile", title: "Profile", description: "Circular portrait beside your introduction, skills, and contact details.", values: { showAbout: true, showAboutHeading: true, showAboutText: true, showAboutImage: true, showHomepageAboutQuote: false, showSkills: true, showLanguagesInAbout: false, showSocialLinksInAbout: false, showContactInAbout: true, showResumeInAbout: false, homepageAboutLayout: "portrait-right", homepageAboutBackground: "none", homepageAboutColumns: 2, homepageAboutSectionGap: 18, homepageAboutPortraitPlacement: "layout", homepageAboutPortraitWidth: 30, homepageAboutPortraitHeight: 260, homepageAboutPortraitScale: 100, homepageAboutPortraitShape: "circle", homepageAboutMinHeight: 0, homepageAboutTextMaxHeight: 0, homepageAboutSkillsBackground: true, homepageAboutSkillsBorder: true, homepageAboutExtrasBackground: false, homepageAboutExtrasBorder: false, homepageAboutExtrasColumns: true, homepageAboutReadMorePlacement: "new-row", homepageAboutReadMoreCustomStyle: false, homepageAboutReadMoreBackground: "#3f7180", homepageAboutReadMoreTextColor: "#f5f2eb", aboutReadMoreStyle: "link", aboutTextAlignment: "left", aboutHeadingAlignment: "left" }, selection: { homepageAboutLayout: "portrait-right" } },
    { id: "wide", title: "Wide canvas", description: "Text and skills beside a square portrait, with contact details.", values: { showAbout: true, showAboutHeading: true, showAboutText: true, showAboutImage: true, showHomepageAboutQuote: false, showSkills: true, showLanguagesInAbout: false, showSocialLinksInAbout: true, showContactInAbout: true, showResumeInAbout: true, homepageAboutLayout: "text-first", homepageAboutBackground: "none", homepageAboutColumns: 2, homepageAboutSectionGap: 32, homepageAboutPortraitPlacement: "right", homepageAboutPortraitWidth: 38, homepageAboutPortraitHeight: 420, homepageAboutPortraitScale: 110, homepageAboutPortraitShape: "square", homepageAboutMinHeight: 360, homepageAboutTextMaxHeight: 0, homepageAboutSkillsBackground: false, homepageAboutSkillsBorder: false, homepageAboutExtrasBackground: true, homepageAboutExtrasBorder: false, homepageAboutExtrasColumns: true, homepageAboutReadMorePlacement: "new-row", homepageAboutReadMoreCustomStyle: false, homepageAboutReadMoreBackground: "#3f7180", homepageAboutReadMoreTextColor: "#f5f2eb", aboutReadMoreStyle: "button", aboutTextAlignment: "left", aboutHeadingAlignment: "center" }, selection: { homepageAboutLayout: "text-first" } },
    { id: "minimal", title: "No portrait", description: "A simple text-led introduction without a profile picture or extras.", values: { showAbout: true, showAboutHeading: true, showAboutText: true, showAboutImage: false, showHomepageAboutQuote: false, showSkills: false, showLanguagesInAbout: false, showSocialLinksInAbout: true, showContactInAbout: true, showResumeInAbout: false, homepageAboutLayout: "portrait-top", homepageAboutBackground: "section", homepageAboutColumns: 1, homepageAboutSectionGap: 12, homepageAboutPortraitPlacement: "layout", homepageAboutPortraitWidth: 24, homepageAboutPortraitHeight: 160, homepageAboutPortraitScale: 90, homepageAboutPortraitShape: "original", homepageAboutMinHeight: 0, homepageAboutTextMaxHeight: 0, homepageAboutSkillsBackground: false, homepageAboutSkillsBorder: false, homepageAboutExtrasBackground: false, homepageAboutExtrasBorder: false, homepageAboutExtrasColumns: false, homepageAboutReadMorePlacement: "hidden", homepageAboutReadMoreCustomStyle: false, homepageAboutReadMoreBackground: "#3f7180", homepageAboutReadMoreTextColor: "#f5f2eb", aboutReadMoreStyle: "link", aboutTextAlignment: "left", aboutHeadingAlignment: "left" }, selection: { homepageAboutLayout: "portrait-top", homepageAboutBackground: "none" } },
  ],
  aboutPage: [
    { id: "profile", title: "Profile", description: "A framed introduction with a circular portrait and separate skill cards.", values: { aboutPageLayout: "in-containers", aboutPageBackground: "section", aboutPageContentBackground: true, aboutPageSectionGap: 18, aboutPagePortraitPlacement: "layout", aboutPagePortraitWidth: 34, aboutPagePortraitHeight: 300, aboutPagePortraitScale: 100, aboutPagePortraitShape: "circle", aboutPageMinHeight: 0, aboutPageTextMaxHeight: 0, aboutPageExtrasColumns: true, aboutPageSkillsBackground: true, aboutPageSkillsBorder: true, aboutPageExtrasBackground: false, aboutPageExtrasBorder: false, aboutPageHeadingAlignment: "center", aboutPageSectionHeadingAlignment: "left", aboutPageTextAlignment: "left" }, selection: { aboutPageLayout: "in-containers" } },
    { id: "editorial", title: "Editorial", description: "An open, text-led introduction with a natural portrait.", values: { aboutPageLayout: "portrait-left", aboutPageBackground: "none", aboutPageContentBackground: false, aboutPageSectionGap: 28, aboutPagePortraitPlacement: "layout", aboutPagePortraitWidth: 32, aboutPagePortraitHeight: 360, aboutPagePortraitScale: 100, aboutPagePortraitShape: "original", aboutPageMinHeight: 300, aboutPageTextMaxHeight: 0, aboutPageExtrasColumns: true, aboutPageSkillsBackground: false, aboutPageSkillsBorder: false, aboutPageExtrasBackground: true, aboutPageExtrasBorder: true, aboutPageHeadingAlignment: "left", aboutPageSectionHeadingAlignment: "left", aboutPageTextAlignment: "left" }, selection: { aboutPageLayout: "portrait-left" } },
    { id: "portrait-top", title: "Portrait first", description: "A square portrait above a centered, full-length introduction.", values: { aboutPageLayout: "portrait-top", aboutPageBackground: "text", aboutPageContentBackground: true, aboutPageSectionGap: 22, aboutPagePortraitPlacement: "layout", aboutPagePortraitWidth: 28, aboutPagePortraitHeight: 240, aboutPagePortraitScale: 100, aboutPagePortraitShape: "square", aboutPageMinHeight: 0, aboutPageTextMaxHeight: 0, aboutPageExtrasColumns: false, aboutPageSkillsBackground: false, aboutPageSkillsBorder: false, aboutPageExtrasBackground: false, aboutPageExtrasBorder: false, aboutPageHeadingAlignment: "center", aboutPageSectionHeadingAlignment: "center", aboutPageTextAlignment: "center" }, selection: { aboutPageLayout: "portrait-top" } },
    { id: "wide", title: "Wide portrait", description: "A tall portrait beside open text and framed contact details.", values: { aboutPageLayout: "text-first", aboutPageBackground: "none", aboutPageContentBackground: false, aboutPageSectionGap: 32, aboutPagePortraitPlacement: "right", aboutPagePortraitWidth: 42, aboutPagePortraitHeight: 480, aboutPagePortraitScale: 110, aboutPagePortraitShape: "original", aboutPageMinHeight: 400, aboutPageTextMaxHeight: 0, aboutPageExtrasColumns: true, aboutPageSkillsBackground: false, aboutPageSkillsBorder: false, aboutPageExtrasBackground: true, aboutPageExtrasBorder: false, aboutPageHeadingAlignment: "left", aboutPageSectionHeadingAlignment: "left", aboutPageTextAlignment: "left" }, selection: { aboutPageLayout: "text-first" } },
  ],
  skills: [
    { id: "cards", title: "Skill cards", description: "Grouped cards with proficiency and related work.", values: { independentSkillsLayout: "cards", independentSkillsGrouping: "sections", independentSkillsShowHeading: true, independentSkillsShowProficiency: true, independentSkillsShowRelatedWork: true, independentSkillsShowGroupDescriptions: true }, selection: { independentSkillsLayout: "cards", independentSkillsGrouping: "sections" } },
    { id: "compact", title: "Compact list", description: "A dense list with proficiency, without related work.", values: { independentSkillsLayout: "compact", independentSkillsGrouping: "flat", independentSkillsShowHeading: true, independentSkillsShowProficiency: true, independentSkillsShowRelatedWork: false, independentSkillsShowGroupDescriptions: false }, selection: { independentSkillsLayout: "compact" } },
    { id: "simple", title: "Names only", description: "A clean skill list without proficiency details.", values: { independentSkillsLayout: "cards", independentSkillsGrouping: "flat", independentSkillsShowHeading: false, independentSkillsShowProficiency: false, independentSkillsShowRelatedWork: false, independentSkillsShowGroupDescriptions: false }, selection: { independentSkillsLayout: "cards", independentSkillsGrouping: "flat" } },
    { id: "buttons", title: "Buttons", description: "Wrap skills into rows of global-style buttons.", values: { independentSkillsLayout: "buttons", independentSkillsGrouping: "flat", independentSkillsShowHeading: true, independentSkillsShowProficiency: false, independentSkillsShowRelatedWork: false, independentSkillsShowGroupDescriptions: false }, selection: { independentSkillsLayout: "buttons" } },
  ],
  languages: [
    { id: "cards", title: "Language cards", description: "Separate cards with language level labels.", values: { independentLanguagesLayout: "cards", independentLanguagesShowHeading: true, independentLanguagesShowProficiency: true }, selection: { independentLanguagesLayout: "cards" } },
    { id: "list", title: "Compact list", description: "A tidy list with levels aligned to the right.", values: { independentLanguagesLayout: "compact", independentLanguagesShowHeading: true, independentLanguagesShowProficiency: true }, selection: { independentLanguagesLayout: "compact", independentLanguagesShowHeading: true } },
    { id: "compact", title: "Compact buttons", description: "Wrap language names into rows of buttons.", values: { independentLanguagesLayout: "buttons", independentLanguagesShowHeading: true, independentLanguagesShowProficiency: false }, selection: { independentLanguagesLayout: "buttons" } },
    { id: "names", title: "Names only", description: "A simple list of languages without level labels.", values: { independentLanguagesLayout: "compact", independentLanguagesShowHeading: false, independentLanguagesShowProficiency: false }, selection: { independentLanguagesLayout: "compact", independentLanguagesShowHeading: false } },
  ],
  homepageSkills: [
    { id: "bubbles", title: "Skill tags", description: "A compact group of labeled skill tags.", values: { homepageAboutSkillDisplay: "bubbles", homepageSkillGrouping: "flat", homepageAboutSkillShowProficiency: false, homepageAboutSkillBubbleColor: "surface", homepageAboutSkillGap: 7 }, selection: { homepageAboutSkillDisplay: "bubbles", homepageAboutSkillBubbleColor: "surface" } },
    { id: "bars", title: "Proficiency bars", description: "Show skill levels as bars, grouped by skill type.", values: { homepageAboutSkillDisplay: "proficiency-bars", homepageSkillGrouping: "sections", homepageAboutSkillShowProficiency: true, homepageAboutSkillBubbleColor: "accent", homepageAboutSkillGap: 12 }, selection: { homepageAboutSkillDisplay: "proficiency-bars" } },
    { id: "minimal", title: "Minimal tags", description: "Simple skill tags with close spacing and no grouping.", values: { homepageAboutSkillDisplay: "bubbles", homepageSkillGrouping: "flat", homepageAboutSkillShowProficiency: false, homepageAboutSkillBubbleColor: "transparent", homepageAboutSkillGap: 3 }, selection: { homepageAboutSkillDisplay: "bubbles", homepageAboutSkillBubbleColor: "transparent" } },
  ],
  homepageLanguages: [
    { id: "cards", title: "Language cards", description: "Language names paired with proficiency levels.", values: { homepageAboutLanguageLayout: "cards", homepageAboutShowLanguagesHeading: true, homepageAboutLanguageShowProficiency: true }, selection: { homepageAboutLanguageLayout: "cards" } },
    { id: "compact", title: "Compact list", description: "A light, aligned list with proficiency levels.", values: { homepageAboutLanguageLayout: "compact", homepageAboutShowLanguagesHeading: true, homepageAboutLanguageShowProficiency: true }, selection: { homepageAboutLanguageLayout: "compact", homepageAboutShowLanguagesHeading: true } },
    { id: "buttons", title: "Compact buttons", description: "Wrap language names into rows of buttons.", values: { homepageAboutLanguageLayout: "buttons", homepageAboutShowLanguagesHeading: true, homepageAboutLanguageShowProficiency: false }, selection: { homepageAboutLanguageLayout: "buttons" } },
    { id: "names", title: "Names only", description: "A compact list without proficiency labels.", values: { homepageAboutLanguageLayout: "compact", homepageAboutShowLanguagesHeading: false, homepageAboutLanguageShowProficiency: false }, selection: { homepageAboutLanguageLayout: "compact", homepageAboutShowLanguagesHeading: false } },
  ],
  aboutSkills: [
    { id: "cards", title: "Skill cards", description: "Cards with proficiency and related projects.", values: { aboutSkillLayout: "cards", aboutPageSkillGrouping: "sections", aboutPageShowSkillsHeading: true, aboutPageSkillShowProficiency: true, aboutPageSkillShowRelatedWork: true, aboutPageSkillShowGroupDescriptions: true }, selection: { aboutSkillLayout: "cards", aboutPageSkillGrouping: "sections" } },
    { id: "compact", title: "Compact list", description: "A dense list with proficiency but no related work.", values: { aboutSkillLayout: "compact", aboutPageSkillGrouping: "flat", aboutPageShowSkillsHeading: true, aboutPageSkillShowProficiency: true, aboutPageSkillShowRelatedWork: false, aboutPageSkillShowGroupDescriptions: false }, selection: { aboutSkillLayout: "compact" } },
    { id: "buttons", title: "Buttons", description: "Wrap skills into rows of global-style buttons.", values: { aboutSkillLayout: "buttons", aboutPageSkillGrouping: "flat", aboutPageShowSkillsHeading: true, aboutPageSkillShowProficiency: false, aboutPageSkillShowRelatedWork: false, aboutPageSkillShowGroupDescriptions: false }, selection: { aboutSkillLayout: "buttons" } },
    { id: "simple", title: "Names only", description: "A minimal skill list without levels or related work.", values: { aboutSkillLayout: "cards", aboutPageSkillGrouping: "flat", aboutPageShowSkillsHeading: false, aboutPageSkillShowProficiency: false, aboutPageSkillShowRelatedWork: false, aboutPageSkillShowGroupDescriptions: false }, selection: { aboutSkillLayout: "cards", aboutPageSkillGrouping: "flat" } },
  ],
  aboutLanguages: [
    { id: "cards", title: "Language cards", description: "Separate cards with language level labels.", values: { aboutLanguageLayout: "cards", aboutPageShowLanguagesHeading: true, aboutPageLanguageShowProficiency: true }, selection: { aboutLanguageLayout: "cards" } },
    { id: "compact", title: "Compact list", description: "A tidy list with proficiency levels.", values: { aboutLanguageLayout: "compact", aboutPageShowLanguagesHeading: true, aboutPageLanguageShowProficiency: true }, selection: { aboutLanguageLayout: "compact", aboutPageShowLanguagesHeading: true } },
    { id: "buttons", title: "Compact buttons", description: "Wrap language names into rows of global-style buttons.", values: { aboutLanguageLayout: "buttons", aboutPageShowLanguagesHeading: true, aboutPageLanguageShowProficiency: false }, selection: { aboutLanguageLayout: "buttons" } },
    { id: "names", title: "Names only", description: "A simple list without proficiency labels.", values: { aboutLanguageLayout: "compact", aboutPageShowLanguagesHeading: false, aboutPageLanguageShowProficiency: false }, selection: { aboutLanguageLayout: "compact", aboutPageShowLanguagesHeading: false } },
  ],
  aboutHobbies: [
    { id: "cards", title: "Hobby cards", description: "Hobby names and descriptions with images.", values: { aboutHobbyLayout: "cards", showHobbyNames: true, showHobbyDescriptions: true, showHobbyImages: true }, selection: { aboutHobbyLayout: "cards" } },
    { id: "gallery", title: "Masonry gallery", description: "A media-first gallery without extra text.", values: { aboutHobbyLayout: "masonry", showHobbyNames: false, showHobbyDescriptions: false, showHobbyImages: true }, selection: { aboutHobbyLayout: "masonry" } },
    { id: "compact", title: "Compact list", description: "A simple list with optional names and descriptions.", values: { aboutHobbyLayout: "compact", showHobbyNames: true, showHobbyDescriptions: true, showHobbyImages: false }, selection: { aboutHobbyLayout: "compact" } },
  ],
  experience: [
    { id: "timeline", title: "Timeline", description: "Chronological entries with dates and organizations.", values: { experienceLayout: "timeline", showExperienceDates: true, showExperienceOrganization: true, showExperienceLocation: true, showExperienceDescription: true, showExperienceEvidence: false }, selection: { experienceLayout: "timeline" } },
    { id: "cards", title: "Cards", description: "Flexible cards with full descriptions and evidence.", values: { experienceLayout: "cards", showExperienceDates: true, showExperienceOrganization: true, showExperienceLocation: true, showExperienceDescription: true, showExperienceEvidence: true }, selection: { experienceLayout: "cards", showExperienceDates: true } },
    { id: "compact", title: "Compact", description: "A concise role and date list.", values: { experienceLayout: "compact", showExperienceDates: true, showExperienceOrganization: true, showExperienceLocation: false, showExperienceDescription: false, showExperienceEvidence: false }, selection: { experienceLayout: "compact" } },
    { id: "minimal", title: "Role-focused", description: "Emphasize role and organization, without extra details.", values: { experienceLayout: "cards", showExperienceDates: false, showExperienceOrganization: true, showExperienceLocation: false, showExperienceDescription: true, showExperienceEvidence: false }, selection: { experienceLayout: "cards", showExperienceDates: false } },
  ],
  education: [
    { id: "timeline", title: "Timeline", description: "A chronological education history.", values: { educationLayout: "timeline", showEducationDates: true, showEducationOrganization: true, showEducationLocation: true, showEducationDescription: true, showEducationEvidence: false }, selection: { educationLayout: "timeline" } },
    { id: "cards", title: "Cards", description: "Roomy cards with details and evidence photos.", values: { educationLayout: "cards", showEducationDates: true, showEducationOrganization: true, showEducationLocation: true, showEducationDescription: true, showEducationEvidence: true }, selection: { educationLayout: "cards", showEducationDates: true } },
    { id: "compact", title: "Compact", description: "A concise list centered on qualification and dates.", values: { educationLayout: "compact", showEducationDates: true, showEducationOrganization: true, showEducationLocation: false, showEducationDescription: false, showEducationEvidence: false }, selection: { educationLayout: "compact" } },
    { id: "qualification", title: "Qualification focus", description: "Show qualification and description without date labels.", values: { educationLayout: "cards", showEducationDates: false, showEducationOrganization: true, showEducationLocation: false, showEducationDescription: true, showEducationEvidence: false }, selection: { educationLayout: "cards", showEducationDates: false } },
  ],
  hobbies: [
    { id: "cards", title: "Hobby cards", description: "Images, titles, and descriptions in cards.", values: { hobbiesLayout: "cards", showHobbyNames: true, showHobbyDescriptions: true, showHobbyImages: true }, selection: { hobbiesLayout: "cards" } },
    { id: "gallery", title: "Media gallery", description: "Image-led gallery with short hobby labels.", values: { hobbiesLayout: "gallery", showHobbyNames: true, showHobbyDescriptions: false, showHobbyImages: true }, selection: { hobbiesLayout: "gallery" } },
    { id: "alternating", title: "Alternating", description: "Alternate text and image placement down the page.", values: { hobbiesLayout: "alternating", showHobbyNames: true, showHobbyDescriptions: true, showHobbyImages: true }, selection: { hobbiesLayout: "alternating" } },
    { id: "masonry", title: "Masonry", description: "A Pinterest-style gallery focused on media.", values: { hobbiesLayout: "masonry", showHobbyNames: false, showHobbyDescriptions: false, showHobbyImages: true }, selection: { hobbiesLayout: "masonry" } },
    { id: "text", title: "Text list", description: "A simple list with no images or videos.", values: { hobbiesLayout: "compact", showHobbyNames: true, showHobbyDescriptions: true, showHobbyImages: false }, selection: { hobbiesLayout: "compact" } },
  ],
  certifications: [
    { id: "cards", title: "Cards", description: "Certificates with issuer, date, and evidence.", values: { certificationsLayout: "cards", showCertificationDates: true, showCertificationIssuer: true, showCertificationDescription: true, showCertificationImages: true }, selection: { certificationsLayout: "cards", showCertificationDates: true } },
    { id: "timeline", title: "Timeline", description: "A chronological certificate list.", values: { certificationsLayout: "timeline", showCertificationDates: true, showCertificationIssuer: true, showCertificationDescription: true, showCertificationImages: false }, selection: { certificationsLayout: "timeline" } },
    { id: "compact", title: "Compact", description: "A minimal list of certificate names and dates.", values: { certificationsLayout: "compact", showCertificationDates: true, showCertificationIssuer: false, showCertificationDescription: false, showCertificationImages: false }, selection: { certificationsLayout: "compact" } },
    { id: "credentials", title: "Credentials", description: "Highlight issuer and description, without evidence images.", values: { certificationsLayout: "cards", showCertificationDates: false, showCertificationIssuer: true, showCertificationDescription: true, showCertificationImages: false }, selection: { certificationsLayout: "cards", showCertificationDates: false } },
  ],
  projects: [
    { id: "featured", title: "Featured work", description: "Large featured projects, with a two-column gallery.", values: { homeProjectDisplay: "featured-expanded", featuredProjectLayout: "cover-left", featuredProjectTextAlignment: "left", projectColumns: 2, showProjectBanners: true, showProjectDates: true, showProjectTags: true, showProjectLinksOnHomepage: true, projectCardTextOnHover: false, projectCardShadow: true, projectHoverLift: true, projectHoverTint: false, showProjectHover: false, projectHoverInfoPosition: "text", showProjectReadButton: true, showProjectVideoOnHover: true, cardHoverEffect: "none" }, selection: { homeProjectDisplay: "featured-expanded" } },
    { id: "featured-gallery", title: "Featured gallery", description: "Show only selected projects in an image-led gallery.", values: { homeProjectDisplay: "featured-gallery", featuredProjectLayout: "stacked", featuredProjectTextAlignment: "center", projectColumns: 3, showProjectBanners: true, showProjectDates: false, showProjectTags: false, showProjectLinksOnHomepage: false, projectCardTextOnHover: true, projectCardShadow: false, projectHoverLift: true, projectHoverTint: true, showProjectHover: false, projectHoverInfoPosition: "media", showProjectReadButton: true, showProjectVideoOnHover: true, cardHoverEffect: "zoom" }, selection: { homeProjectDisplay: "featured-gallery" } },
    { id: "gallery", title: "Visual gallery", description: "A three-column project gallery with image-forward cards.", values: { homeProjectDisplay: "all-gallery", featuredProjectLayout: "stacked", featuredProjectTextAlignment: "center", projectColumns: 3, showProjectBanners: true, showProjectDates: false, showProjectTags: false, showProjectLinksOnHomepage: false, projectCardTextOnHover: true, projectCardShadow: false, projectHoverLift: true, projectHoverTint: true, showProjectHover: false, projectHoverInfoPosition: "media", showProjectReadButton: true, showProjectVideoOnHover: true, cardHoverEffect: "zoom" }, selection: { homeProjectDisplay: "all-gallery", projectColumns: 3 } },
    { id: "details", title: "Detailed cards", description: "Two-column cards with descriptions, tags, and links.", values: { homeProjectDisplay: "all-gallery", featuredProjectLayout: "cover-right", featuredProjectTextAlignment: "left", projectColumns: 2, showProjectBanners: true, showProjectDates: true, showProjectTags: true, showProjectLinksOnHomepage: true, projectCardTextOnHover: false, projectCardShadow: true, projectHoverLift: false, projectHoverTint: false, showProjectHover: true, projectHoverInfoPosition: "text", showProjectReadButton: true, showProjectVideoOnHover: false, cardHoverEffect: "glow" }, selection: { homeProjectDisplay: "all-gallery", projectColumns: 2 } },
  ],
  categories: [
    { id: "image-left", title: "Editorial rows", description: "Wide category cards with images on the left.", values: { homeCategoryDisplay: "image-left", homeCategoryImageHeight: 260, homeCategoryImageWidth: 38, homeCategoryGap: 14, showCategoryBanners: true, homeCategoryBackground: true, showHomeCategorySummary: true, showHomeCategoryTags: true, showCategoryCounts: false, includeExperienceEvidenceInCategoryImages: true, includeProjectEvidenceInCategoryImages: true, showCategoryFeaturedCover: true, showCategoryFeaturedDescription: true, showCategoryFeaturedStory: true, showCategoryFeaturedDates: true, showCategoryFeaturedTags: true, categoryPageSpacing: 48 }, selection: { homeCategoryDisplay: "image-left", showCategoryBanners: true } },
    { id: "image-right", title: "Image right", description: "Mirrored rows with generous image space.", values: { homeCategoryDisplay: "image-right", homeCategoryImageHeight: 300, homeCategoryImageWidth: 42, homeCategoryGap: 20, showCategoryBanners: true, homeCategoryBackground: false, showHomeCategorySummary: true, showHomeCategoryTags: false, showCategoryCounts: true, includeExperienceEvidenceInCategoryImages: true, includeProjectEvidenceInCategoryImages: false, showCategoryFeaturedCover: true, showCategoryFeaturedDescription: true, showCategoryFeaturedStory: false, showCategoryFeaturedDates: true, showCategoryFeaturedTags: true, categoryPageSpacing: 64 }, selection: { homeCategoryDisplay: "image-right" } },
    { id: "minimal", title: "Minimal cards", description: "Compact cards with summaries and no extra labels.", values: { homeCategoryDisplay: "image-left", homeCategoryImageHeight: 180, homeCategoryImageWidth: 28, homeCategoryGap: 10, showCategoryBanners: false, homeCategoryBackground: true, showHomeCategorySummary: false, showHomeCategoryTags: false, showCategoryCounts: false, includeExperienceEvidenceInCategoryImages: false, includeProjectEvidenceInCategoryImages: false, showCategoryFeaturedCover: false, showCategoryFeaturedDescription: false, showCategoryFeaturedStory: false, showCategoryFeaturedDates: false, showCategoryFeaturedTags: false, categoryPageSpacing: 32 }, selection: { homeCategoryDisplay: "image-left", showCategoryBanners: false } },
  ],
  footer: [
    { id: "full-width", title: "Open footer", description: "Full-width rows with two content columns.", values: { footerLayout: "full-width", footerDirection: "row", footerColumns: 2, footerAlignment: "left", useCustomFooterRadius: false, footerRadius: 8, showFooterQuickLinks: true, showFooterCategories: true, showFooterQuote: false, showFooterContact: true, showFooterBranding: true, showSocialLinksInFooter: true, showResumeInFooter: false }, selection: { footerLayout: "full-width" } },
    { id: "floating", title: "Floating panel", description: "A contained panel with centered, stacked content.", values: { footerLayout: "floating", footerDirection: "columns", footerColumns: 3, footerAlignment: "center", useCustomFooterRadius: true, footerRadius: 24, showFooterQuickLinks: true, showFooterCategories: false, showFooterQuote: true, showFooterContact: true, showFooterBranding: true, showSocialLinksInFooter: true, showResumeInFooter: false }, selection: { footerLayout: "floating" } },
    { id: "rounded", title: "Rounded details", description: "A rounded panel with a compact three-column layout.", values: { footerLayout: "rounded", footerDirection: "columns", footerColumns: 3, footerAlignment: "left", useCustomFooterRadius: true, footerRadius: 16, showFooterQuickLinks: true, showFooterCategories: true, showFooterQuote: true, showFooterContact: false, showFooterBranding: true, showSocialLinksInFooter: true, showResumeInFooter: true }, selection: { footerLayout: "rounded" } },
  ],
};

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
          ${renderReferencesPageSettings(settings)}
          ${renderStandaloneSkillsSettings(settings)}
          ${renderStandaloneLanguagesSettings(settings)}
          ${renderAboutPageSettingsFields(settings)}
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

function renderReferencesPageSettings(settings: Settings): string {
  return renderSettingsGroup("Recommendations page", `
    <p class="[margin:0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">Uses your portfolio's existing theme, typography, and navigation.</p>
    <label>Page title<input name="referencesPageTitle" value="${escapeHtml(settings.referencesPageTitle)}" maxlength="80" /></label>
    ${renderToggle("referencesPageShowIntroduction", "Show introduction", settings.referencesPageShowIntroduction)}
    <label>Introduction<textarea name="referencesPageDescription" rows="3" maxlength="240">${escapeHtml(settings.referencesPageDescription)}</textarea></label>
    <label>Recommendation layout<select name="referencesPageLayout">${renderSelectOptions(["cards", "list"], settings.referencesPageLayout)}</select></label>
    ${renderToggle("referencesPageShowDate", "Show recommendation date", settings.referencesPageShowDate)}
    ${renderSettingsSubtopic("Advanced recommendations page layout", `
      ${renderAlignmentControl("referencesPageHeadingAlignment", "Header text alignment", settings.referencesPageHeadingAlignment)}
      <p class="[margin:0] [color:var(--muted)] [font-size:10px]">This aligns the page title and introduction. The back link remains on the left.</p>
    `)}
  `);
}

function renderAboutPageSettingsFields(settings: Settings): string {
  return renderSettingsGroup("About page", `
        <p class="[margin:0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">Control your dedicated About page separately from the homepage About section.</p>
        ${renderToggle("showAboutPageHeading", "Show page heading", settings.showAboutPageHeading)}
        <label>Page heading<input name="aboutPageTitle" value="${escapeHtml(settings.aboutPageTitle)}" maxlength="80" /></label>
        ${renderToggle("showAboutPageIntroduction", "Show introduction text", settings.showAboutPageIntroduction)}
        <label>Longer introduction<textarea name="aboutPageText" rows="7" placeholder="Share more about who you are, what inspires your work, or the story behind your portfolio.">${escapeHtml(settings.aboutPageText)}</textarea></label>
        ${renderToggle("showAboutPageQuote", "Show quote section", settings.showAboutPageQuote)}
        <label>About page quote<textarea name="aboutPageQuote" rows="3" maxlength="500" placeholder="A short quote that reflects your perspective.">${escapeHtml(settings.aboutPageQuote)}</textarea></label>
        <label>Quote attribution<input name="aboutPageQuoteAttribution" value="${escapeHtml(settings.aboutPageQuoteAttribution)}" maxlength="100" placeholder="Name or source (optional)" /></label>
        ${renderToggle("showAboutImageOnAboutPage", "Show profile image", settings.showAboutImageOnAboutPage)}
        <input type="hidden" name="aboutPageLayout" value="${settings.aboutPageLayout}" />
        ${renderLayoutTemplates(settings, "aboutPage")}
        ${renderSettingsSubtopic("Advanced About page layout", `
          <label>Page heading alignment<select name="aboutPageHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutPageHeadingAlignment)}</select></label>
          <label>Introduction text alignment<select name="aboutPageTextAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutPageTextAlignment)}</select></label>
          <label>Section heading alignment<select name="aboutPageSectionHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutPageSectionHeadingAlignment)}</select></label>
          <label class="range-label">Space between About page content<output>${settings.aboutPageSectionGap}px</output><input name="aboutPageSectionGap" type="range" min="0" max="64" step="2" value="${settings.aboutPageSectionGap}" /></label>
          <label>Introduction background<select name="aboutPageBackground">${renderSelectOptions(["section", "text", "none"], settings.aboutPageBackground)}</select></label>
          <label>Portrait placement<select name="aboutPagePortraitPlacement">${renderSelectOptions(["layout", "left", "right", "top"], settings.aboutPagePortraitPlacement)}</select></label>
          <label class="range-label">Portrait width <output>${settings.aboutPagePortraitWidth}%</output><input name="aboutPagePortraitWidth" type="range" min="20" max="60" step="2" value="${settings.aboutPagePortraitWidth}" /></label>
          <label class="range-label">Portrait height <output>${settings.aboutPagePortraitHeight}px</output><input name="aboutPagePortraitHeight" type="range" min="120" max="560" step="10" value="${settings.aboutPagePortraitHeight}" /></label>
          <label class="range-label">Portrait scale <output>${settings.aboutPagePortraitScale}%</output><input name="aboutPagePortraitScale" type="range" min="70" max="130" step="5" value="${settings.aboutPagePortraitScale}" /></label>
          <label>Portrait shape<select name="aboutPagePortraitShape">${renderSelectOptions(["original", "square", "circle"], settings.aboutPagePortraitShape)}</select></label>
          <label class="range-label">Minimum introduction height <output>${settings.aboutPageMinHeight}px</output><input name="aboutPageMinHeight" type="range" min="0" max="720" step="20" value="${settings.aboutPageMinHeight}" /></label>
          <label class="range-label">Introduction text height limit <output>${settings.aboutPageTextMaxHeight ? `${settings.aboutPageTextMaxHeight}px` : "No limit"}</output><input name="aboutPageTextMaxHeight" type="range" min="0" max="720" step="20" value="${settings.aboutPageTextMaxHeight}" /></label>
          ${renderToggle("aboutPageExtrasColumns", "Place contact and social details in columns", settings.aboutPageExtrasColumns)}
          ${renderToggle("aboutPageSkillsBackground", "Show a background behind skills", settings.aboutPageSkillsBackground)}
          ${renderToggle("aboutPageSkillsBorder", "Show a border around skills", settings.aboutPageSkillsBorder)}
          ${renderToggle("aboutPageExtrasBackground", "Show a background behind contact details", settings.aboutPageExtrasBackground)}
          ${renderToggle("aboutPageExtrasBorder", "Show a border around contact details", settings.aboutPageExtrasBorder)}
        `)}
        ${renderSettingsSubtopic("Hobbies", `
          ${renderToggle("showHobbyGalleryOnAboutPage", "Show hobbies", settings.showHobbyGalleryOnAboutPage)}
          <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showHobbyGalleryOnAboutPage">
            <label>Section heading<input name="aboutPageHobbiesHeading" value="${escapeHtml(settings.aboutPageHobbiesHeading)}" maxlength="60" /></label>
            <input type="hidden" name="aboutHobbyLayout" value="${settings.aboutHobbyLayout}" />
            ${renderLayoutTemplates(settings, "aboutHobbies")}
            ${renderSettingsSubtopic("Advanced About page hobbies layout", `
              ${renderToggle("showHobbyNames", "Show hobby names", settings.showHobbyNames)}
              ${renderToggle("showHobbyDescriptions", "Show hobby descriptions", settings.showHobbyDescriptions)}
              ${renderToggle("showHobbyImages", "Show hobby images and videos", settings.showHobbyImages)}
            `)}
          </div>
        `)}
        ${renderSettingsSubtopic("Skills", `
          ${renderToggle("showAboutPageSkills", "Show skills on the About page", settings.showAboutPageSkills)}
          ${renderToggle("aboutPageShowSkillsHeading", "Show skills section heading", settings.aboutPageShowSkillsHeading)}
          <label>Section heading<input name="aboutPageSkillsHeading" value="${escapeHtml(settings.aboutPageSkillsHeading)}" maxlength="60" /></label>
          <input type="hidden" name="aboutSkillLayout" value="${settings.aboutSkillLayout}" />
          ${renderLayoutTemplates(settings, "aboutSkills")}
          <label>Skills grouping<select name="aboutPageSkillGrouping"><option value="flat" ${settings.aboutPageSkillGrouping === "flat" ? "selected" : ""}>One group</option><option value="sections" ${settings.aboutPageSkillGrouping === "sections" ? "selected" : ""}>Group by skill sections</option></select></label>
          <p class="[margin:-8px_0_0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">Create sections and assign each skill to one in the Skills tab. Enable “Show on About page” for each section.</p>
          ${renderSettingsSubtopic("Advanced About page skills layout", `
            <label>Skill button alignment<select name="aboutPageSkillButtonAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutPageSkillButtonAlignment)}</select></label>
            ${renderToggle("aboutPageSkillShowProficiency", "Show skill proficiency", settings.aboutPageSkillShowProficiency)}
            ${renderToggle("aboutPageSkillShowRelatedWork", "Show related projects and experience", settings.aboutPageSkillShowRelatedWork)}
            ${renderToggle("aboutPageSkillShowGroupDescriptions", "Show skill section descriptions", settings.aboutPageSkillShowGroupDescriptions)}
          `)}
        `)}
        ${renderSettingsSubtopic("Languages", `
          ${renderToggle("showAboutPageLanguages", "Show languages on the About page", settings.showAboutPageLanguages)}
          ${renderToggle("aboutPageShowLanguagesHeading", "Show languages section heading", settings.aboutPageShowLanguagesHeading)}
          <label>Section heading<input name="aboutPageLanguagesHeading" value="${escapeHtml(settings.aboutPageLanguagesHeading)}" maxlength="60" /></label>
          <input type="hidden" name="aboutLanguageLayout" value="${settings.aboutLanguageLayout}" />
          ${renderLayoutTemplates(settings, "aboutLanguages")}
          ${renderSettingsSubtopic("Advanced About page languages layout", `
            ${renderToggle("aboutPageLanguageShowProficiency", "Show language proficiency", settings.aboutPageLanguageShowProficiency)}
          `)}
        `)}
        ${renderSettingsSubtopic("Contact and links", `
          ${renderToggle("showSocialLinksOnAboutPage", "Show social links", settings.showSocialLinksOnAboutPage)}
          ${renderToggle("showContactOnAboutPage", "Show contact details", settings.showContactOnAboutPage)}
          ${renderToggle("showResumeOnAboutPage", "Show resume download", settings.showResumeOnAboutPage)}
        `)}
      `, false);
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
    ${renderSettingsSubtopic("Shared button styling", `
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
    `)}
    ${renderSettingsSubtopic("Global settings", `
      <label>Heading font<select name="headingFont">${renderFontOptions(settings.headingFont)}</select></label>
      <label>Body font<select name="bodyFont">${renderFontOptions(settings.bodyFont)}</select></label>
      ${renderDateFormatControl(settings)}
      <label>Global section heading alignment<select name="globalHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.globalHeadingAlignment)}</select></label>
      <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
        Portfolio content width
        <span data-content-width-value>${settings.contentWidth}px</span>
        <input name="contentWidth" type="range" min="760" max="1600" step="40" value="${settings.contentWidth}" />
      </label>
      ${renderToggle("useSectionAlignmentOverrides", "Override alignment for individual sections", settings.useSectionAlignmentOverrides)}
      <div class="conditional-settings [display:grid] [gap:18px]" data-visible-when="useSectionAlignmentOverrides">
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
    `)}
    ${renderSettingsSubtopic("Advanced spacing and effects", `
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
    `)}
    ${renderSectionOrder(settings)}
    <div class="settings-inline-control">
      ${renderResponsiveSettings(settings)}
      <p>When enabled, galleries choose readable column counts and navigation reflows on tablets and smaller screens. This overrides the fixed projects-per-row setting.</p>
    </div>
  `, false);
}

function renderSectionOrder(settings: Settings): string {
  const sections = [
    ["about", "About"],
    ["skills", "Skills"],
    ["languages", "Languages"],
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
  return renderSettingsSubtopic("Homepage section order", `
      <p class="[color:var(--muted)] [font-size:10px]">Drag sections or use the arrows to change their public order.</p>
      <input type="hidden" name="homeSectionOrder" value="${escapeHtml(order.join(","))}" />
      <ol class="home-section-order [display:grid] [gap:5px] [padding:0] [list-style:none]">
        ${orderedSections.map(([id, label], index) => `<li draggable="true" data-section-id="${escapeHtml(id)}" class="[display:flex] [align-items:center] [justify-content:space-between] [gap:8px] [padding:6px_8px] [border:1px_solid_var(--line)] [border-radius:6px] [cursor:grab]"><span>${escapeHtml(label)}</span><span class="[display:flex] [gap:4px]"><button type="button" data-action="move-home-section" data-id="${escapeHtml(id)}" data-direction="up" ${index === 0 ? "disabled" : ""} aria-label="Move ${escapeHtml(label)} up">↑</button><button type="button" data-action="move-home-section" data-id="${escapeHtml(id)}" data-direction="down" ${index === orderedSections.length - 1 ? "disabled" : ""} aria-label="Move ${escapeHtml(label)} down">↓</button></span></li>`).join("")}
      </ol>
  `);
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
  `;
}

function renderNavigationSettings(settings: Settings): string {
  return renderSettingsSubtopic("Navbar", `
    ${renderToggle("navShowHome", "Show Home link", settings.navShowHome)}
    ${renderToggle("navShowAbout", "Show About link when the section is available", settings.navShowAbout)}
    ${renderToggle("navShowCategories", "Show category links", settings.navShowCategories)}
    ${renderToggle("showSubcategoriesInNav", "Show subcategories", settings.showSubcategoriesInNav)}
    ${renderToggle("showRecommendations", "Enable recommendations on this portfolio", settings.showRecommendations)}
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
      <label>Portfolio name alignment<select name="navBrandAlignment">${renderSelectOptions(["left", "center", "right"], settings.navBrandAlignment)}</select></label>
      <label class="range-label">Text size <output>${settings.navFontSize}px</output><input name="navFontSize" type="range" min="8" max="24" step="1" value="${settings.navFontSize}" /></label>
      <label class="range-label">Space between links <output>${settings.navGap}px</output><input name="navGap" type="range" min="0" max="60" step="1" value="${settings.navGap}" /></label>
      <label class="range-label">Horizontal padding <output>${settings.navLinkPaddingX}px</output><input name="navLinkPaddingX" type="range" min="0" max="30" step="1" value="${settings.navLinkPaddingX}" /></label>
      <label class="range-label">Vertical padding <output>${settings.navLinkPaddingY}px</output><input name="navLinkPaddingY" type="range" min="0" max="20" step="1" value="${settings.navLinkPaddingY}" /></label>
      <label class="range-label">Corner radius <output>${settings.navLinkRadius}px</output><input name="navLinkRadius" type="range" min="0" max="30" step="1" value="${settings.navLinkRadius}" /></label>
    </div>
  `);
}

function renderContactPageSettings(settings: Settings): string {
  return renderSettingsGroup("Contact page", `
    ${renderToggle("showContactPage", "Show a Contact page in navigation", settings.showContactPage)}
    ${renderToggle("contactPageShowEmail", "Show email address", settings.contactPageShowEmail)}
    ${renderToggle("contactPageShowPhone", "Show phone number", settings.contactPageShowPhone)}
    ${renderToggle("contactPageShowLocation", "Show location", settings.contactPageShowLocation)}
    ${renderToggle("contactPageShowSocials", "Show social links", settings.contactPageShowSocials)}
    ${renderToggle("contactPageShowForm", "Show message form", settings.contactPageShowForm)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:16px]" data-visible-when="showContactPage">
      <label>Page heading<input name="contactPageTitle" value="${escapeHtml(settings.contactPageTitle)}" maxlength="80" /></label>
      <label>Introduction<textarea name="contactPageText" rows="4" maxlength="500" placeholder="Tell visitors what they can contact you about.">${escapeHtml(settings.contactPageText)}</textarea></label>
      ${renderSettingsSubtopic("Advanced Contact page layout", `
        ${renderAlignmentControl("contactPageHeadingAlignment", "Header text alignment", settings.contactPageHeadingAlignment)}
        <p class="[margin:0] [color:var(--muted)] [font-size:10px]">This aligns the page title and introduction. The back link remains on the left.</p>
      `)}
      <p class="[margin:0] [color:var(--muted)] [font-size:10px] [line-height:1.6]">Visitors can use a short message form that opens their email app. Your email, phone, location, and social links are managed under Account.</p>
    </div>
  `);
}

function renderResponsiveSettings(settings: Settings): string {
  return renderToggle("flexibleLayout", "Adapt galleries and navigation to the available screen width", settings.flexibleLayout);
}

function renderAboutSettings(settings: Settings): string {
  return renderSettingsGroup("About", `
    ${renderHomepageLayoutChoices(settings)}
    ${renderSettingsSubtopic("Advanced homepage header layout", `
      <label>Main heading alignment<select name="heroAlignment">${renderSelectOptions(["left", "center", "right"], settings.heroAlignment)}</select></label>
      <label class="range-label">Space above main heading<output>${settings.heroSpaceAbove}px</output><input name="heroSpaceAbove" type="range" min="0" max="220" step="5" value="${settings.heroSpaceAbove}" /></label>
      <label class="range-label">Space below main heading<output>${settings.heroSpaceBelow}px</output><input name="heroSpaceBelow" type="range" min="0" max="220" step="5" value="${settings.heroSpaceBelow}" /></label>
    `)}
      ${renderToggle("showHeroEyebrow", "Show small introduction line", settings.showHeroEyebrow)}
      <label>Small introduction line<input name="heroEyebrow" value="${escapeHtml(settings.heroEyebrow)}" maxlength="100" /></label>
      ${renderToggle("showHeroTitle", "Show homepage title", settings.showHeroTitle)}
      <label>Homepage title<input name="heroTitle" value="${escapeHtml(settings.heroTitle || settings.title)}" maxlength="80" /></label>
      ${renderToggle("showHeroDescription", "Show homepage introduction", settings.showHeroDescription)}
      <label>Homepage introduction<textarea name="heroDescription" rows="3" maxlength="220">${escapeHtml(settings.heroDescription || settings.subtitle)}</textarea></label>
    ${renderSettingsSubtopic("Homepage About content", `
      ${renderToggle("showAbout", "Show About section on homepage", settings.showAbout)}
      ${renderToggle("showAboutHeading", "Show About heading", settings.showAboutHeading)}
      <label>About heading<input name="aboutTitle" value="${escapeHtml(settings.aboutTitle)}" maxlength="80" /></label>
      ${renderToggle("showAboutText", "Show introduction text", settings.showAboutText)}
      <label>Short introduction<textarea name="aboutText" rows="4">${escapeHtml(settings.aboutText)}</textarea></label>
      ${renderToggle("showHomepageAboutQuote", "Show quote", settings.showHomepageAboutQuote)}
      <label>Quote<textarea name="homepageAboutQuote" rows="3" maxlength="500" placeholder="A short quote for your homepage About section.">${escapeHtml(settings.homepageAboutQuote)}</textarea></label>
      <label>Quote attribution<input name="homepageAboutQuoteAttribution" value="${escapeHtml(settings.homepageAboutQuoteAttribution)}" maxlength="100" placeholder="Name or source (optional)" /></label>
      ${renderToggle("showAboutImage", "Show profile picture", settings.showAboutImage)}
      <div class="image-upload-row [display:grid] [grid-template-columns:minmax(0,_1fr)_34px] [align-items:end] [gap:8px] [&_label]:[min-width:0]">
        <label>Profile picture<input name="profilePictureFile" type="file" accept="image/*" /></label>
        <input type="checkbox" name="removeProfilePicture" hidden />
        <button type="button" class="image-clear ${settings.profilePicture ? "" : "hidden"} ${editorStyles.imageClearClasses}" data-action="clear-setting-image" data-field="profilePicture" aria-label="Remove saved profile picture">×</button>
      </div>
      <input type="hidden" name="profilePictureStored" value="${escapeHtml(settings.profilePicture)}" />
      <div data-profile-picture-preview-container class="[display:grid] [gap:8px]">${settings.profilePicture
        ? `<img data-profile-picture-preview src="${escapeHtml(settings.profilePicture)}" alt="Current profile picture" class="[max-width:180px] [max-height:180px] [border-radius:8px] [object-fit:cover]" />`
        : `<p data-profile-picture-empty class="[margin:0] [color:var(--muted)] [font-size:10px]">No profile picture uploaded.</p>`}</div>
      ${renderToggle("showSocialLinksInAbout", "Show social links on homepage", settings.showSocialLinksInAbout)}
      ${renderToggle("showContactInAbout", "Show contact details on homepage", settings.showContactInAbout)}
      ${renderToggle("showResumeInAbout", "Show resume download on homepage", settings.showResumeInAbout)}
    `)}
    <input type="hidden" name="homepageAboutLayout" value="${settings.homepageAboutLayout}" />
    ${renderLayoutTemplates(settings, "homepageAbout")}
    ${renderSettingsSubtopic("Advanced homepage About layout", `
      <label>Introduction text alignment<select name="aboutTextAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutTextAlignment)}</select></label>
      <label>About heading alignment<select name="aboutHeadingAlignment">${renderSelectOptions(["left", "center", "right"], settings.aboutHeadingAlignment)}</select></label>
      <label>Read-more link style<select name="aboutReadMoreStyle">${renderSelectOptions(["link", "button"], settings.aboutReadMoreStyle)}</select></label>
      <label>Background coverage<select name="homepageAboutBackground">${renderSelectOptions(["text", "section", "none"], settings.homepageAboutBackground)}</select></label>
      <label>Content columns<select name="homepageAboutColumns">${renderSelectOptions(["1", "2", "3"], String(settings.homepageAboutColumns))}</select></label>
      <label class="range-label">Space between About content<output>${settings.homepageAboutSectionGap}px</output><input name="homepageAboutSectionGap" type="range" min="0" max="64" step="2" value="${settings.homepageAboutSectionGap}" /></label>
      <label>Portrait placement<select name="homepageAboutPortraitPlacement">${renderSelectOptions(["layout", "left", "right", "top"], settings.homepageAboutPortraitPlacement)}</select></label>
      <label class="range-label">Portrait width <output>${settings.homepageAboutPortraitWidth}%</output><input name="homepageAboutPortraitWidth" type="range" min="20" max="60" step="2" value="${settings.homepageAboutPortraitWidth}" /></label>
      <label class="range-label">Portrait height <output data-setting-output="homepageAboutPortraitHeight">${settings.homepageAboutPortraitHeight}px</output><input name="homepageAboutPortraitHeight" type="range" min="120" max="520" step="10" value="${settings.homepageAboutPortraitHeight}" /></label>
      <label class="range-label">Portrait scale <output data-setting-output="homepageAboutPortraitScale">${settings.homepageAboutPortraitScale}%</output><input name="homepageAboutPortraitScale" type="range" min="70" max="130" step="5" value="${settings.homepageAboutPortraitScale}" /></label>
      <label>Portrait shape<select name="homepageAboutPortraitShape">${renderSelectOptions(["original", "square", "circle"], settings.homepageAboutPortraitShape)}</select></label>
      <label class="range-label">Minimum section height <output>${settings.homepageAboutMinHeight}px</output><input name="homepageAboutMinHeight" type="range" min="0" max="720" step="20" value="${settings.homepageAboutMinHeight}" /></label>
      <label class="range-label">About text height limit <output>${settings.homepageAboutTextMaxHeight ? `${settings.homepageAboutTextMaxHeight}px` : "No limit"}</output><input name="homepageAboutTextMaxHeight" type="range" min="0" max="720" step="20" value="${settings.homepageAboutTextMaxHeight}" /></label>
      ${renderToggle("homepageAboutExtrasColumns", "Place contact and social details in columns", settings.homepageAboutExtrasColumns)}
      <div class="settings-inline-heading">Individual content panels</div>
      ${renderToggle("homepageAboutSkillsBackground", "Show a background behind skills", settings.homepageAboutSkillsBackground)}
      ${renderToggle("homepageAboutSkillsBorder", "Show a border around skills", settings.homepageAboutSkillsBorder)}
      ${renderToggle("homepageAboutExtrasBackground", "Show a background behind contact and social details", settings.homepageAboutExtrasBackground)}
      ${renderToggle("homepageAboutExtrasBorder", "Show a border around contact and social details", settings.homepageAboutExtrasBorder)}
      <label>Read-more button placement<select name="homepageAboutReadMorePlacement">${renderSelectOptions(["under-extras", "new-row", "hidden"], settings.homepageAboutReadMorePlacement)}</select></label>
      ${renderToggle("homepageAboutReadMoreCustomStyle", "Use custom read-more button colors", settings.homepageAboutReadMoreCustomStyle)}
      <div class="conditional-settings [display:grid] [gap:13px]" data-visible-when="homepageAboutReadMoreCustomStyle">
        <label>Button background<input name="homepageAboutReadMoreBackground" type="color" value="${escapeHtml(settings.homepageAboutReadMoreBackground)}" /></label>
        <label>Button text<input name="homepageAboutReadMoreTextColor" type="color" value="${escapeHtml(settings.homepageAboutReadMoreTextColor)}" /></label>
      </div>
    `, false)}
    ${renderSettingsSubtopic("Homepage skills", `
      ${renderToggle("showSkills", "Show skills in homepage About section", settings.showSkills)}
      <label>Skills heading<input name="skillsHeading" value="${escapeHtml(settings.skillsHeading)}" maxlength="60" /></label>
      <input type="hidden" name="homepageAboutSkillDisplay" value="${settings.homepageAboutSkillDisplay}" />
      ${renderLayoutTemplates(settings, "homepageSkills")}
      ${renderSettingsSubtopic("Advanced homepage skills layout", `
        <label>Skill arrangement<select name="homepageSkillGrouping">${renderSelectOptions(["flat", "sections"], settings.homepageSkillGrouping)}</select></label>
        <label>Skill button alignment<select name="homepageAboutSkillButtonAlignment">${renderSelectOptions(["left", "center", "right"], settings.homepageAboutSkillButtonAlignment)}</select></label>
        ${renderToggle("homepageAboutSkillShowProficiency", "Show proficiency labels", settings.homepageAboutSkillShowProficiency)}
        <label class="range-label">Space between skills<output>${settings.homepageAboutSkillGap}px</output><input name="homepageAboutSkillGap" type="range" min="0" max="24" step="1" value="${settings.homepageAboutSkillGap}" /></label>
      `)}
    `)}
    ${renderSettingsSubtopic("Homepage languages", `
      ${renderToggle("showLanguagesInAbout", "Show languages in homepage About section", settings.showLanguagesInAbout)}
      ${renderToggle("homepageAboutShowLanguagesHeading", "Show languages section heading", settings.homepageAboutShowLanguagesHeading)}
      <label>Languages heading<input name="languagesHeading" value="${escapeHtml(settings.languagesHeading)}" maxlength="60" /></label>
      <input type="hidden" name="homepageAboutLanguageLayout" value="${settings.homepageAboutLanguageLayout}" />
      ${renderLayoutTemplates(settings, "homepageLanguages")}
      ${renderSettingsSubtopic("Advanced homepage languages layout", `
        ${renderToggle("homepageAboutLanguageShowProficiency", "Show language proficiency", settings.homepageAboutLanguageShowProficiency)}
      `)}
    `)}
  `, false);
}

function renderStandaloneSkillsSettings(settings: Settings): string {
  return renderSettingsGroup("Skills", `
    ${renderToggle("showIndependentSkillsSection", "Show separate skills section", settings.showIndependentSkillsSection)}
    ${renderToggle("independentSkillsShowHeading", "Show skills section heading", settings.independentSkillsShowHeading)}
    <label>Section heading<input name="independentSkillsHeading" value="${escapeHtml(settings.independentSkillsHeading)}" maxlength="60" /></label>
    <input type="hidden" name="independentSkillsLayout" value="${settings.independentSkillsLayout}" />
    ${renderLayoutTemplates(settings, "skills")}
    ${renderSettingsSubtopic("Advanced skills layout", `
      <label>Skill arrangement<select name="independentSkillsGrouping">${renderSelectOptions(["flat", "sections"], settings.independentSkillsGrouping)}</select></label>
      <label>Skill button alignment<select name="independentSkillsButtonAlignment">${renderSelectOptions(["left", "center", "right"], settings.independentSkillsButtonAlignment)}</select></label>
      ${renderToggle("independentSkillsShowProficiency", "Show skill proficiency", settings.independentSkillsShowProficiency)}
      ${renderToggle("independentSkillsShowRelatedWork", "Show related projects and experience", settings.independentSkillsShowRelatedWork)}
      ${renderToggle("independentSkillsShowGroupDescriptions", "Show skill section descriptions", settings.independentSkillsShowGroupDescriptions)}
    `)}
  `, false);
}

function renderStandaloneLanguagesSettings(settings: Settings): string {
  return renderSettingsGroup("Languages", `
    ${renderToggle("showIndependentLanguagesSection", "Show separate languages section", settings.showIndependentLanguagesSection)}
    ${renderToggle("independentLanguagesShowHeading", "Show languages section heading", settings.independentLanguagesShowHeading)}
    <label>Section heading<input name="independentLanguagesHeading" value="${escapeHtml(settings.independentLanguagesHeading)}" maxlength="60" /></label>
    <input type="hidden" name="independentLanguagesLayout" value="${settings.independentLanguagesLayout}" />
    ${renderLayoutTemplates(settings, "languages")}
    ${renderSettingsSubtopic("Advanced languages layout", `
      ${renderToggle("independentLanguagesShowProficiency", "Show language proficiency", settings.independentLanguagesShowProficiency)}
    `)}
  `, false);
}

function renderLayoutTemplates(settings: Settings, group: string): string {
  const templates = layoutTemplates[group];
  if (!templates) return "";
  return `
    <div class="layout-template-picker" role="group" aria-label="${escapeHtml(group)} layout templates">
      ${templates.map((template) => {
        const selected = isLayoutTemplateSelected(template, settings);
        const previewClass = group === "homepageAbout"
          ? `layout-template-preview layout-template-preview-about-shared-${escapeHtml(template.id)}`
          : `layout-template-preview layout-template-preview-${escapeHtml(group)}-${escapeHtml(template.id)}`;
        const preview = renderLayoutTemplatePreview(group, template, previewClass);
        return `
          <button type="button" class="layout-template-choice ${selected ? "selected" : ""}" data-layout-template="${group}:${template.id}" aria-pressed="${selected}">
            ${preview}
            <span class="layout-template-copy"><b>${escapeHtml(template.title)}</b><small>${escapeHtml(template.description)}</small></span>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderLayoutTemplatePreview(group: string, template: LayoutTemplate, previewClass: string): string {
  const values = template.values;
  if (group === "homepageAbout") {
    return renderAboutLayoutPreview(previewClass, {
      layoutGroup: "homepageAbout",
      layout: String(values.homepageAboutLayout),
      placement: String(values.homepageAboutPortraitPlacement),
      shape: String(values.homepageAboutPortraitShape),
      background: String(values.homepageAboutBackground),
      portrait: Boolean(values.showAboutImage),
      heading: Boolean(values.showAboutHeading),
      introduction: Boolean(values.showAboutText),
      quote: Boolean(values.showHomepageAboutQuote),
      skills: Boolean(values.showSkills),
      languages: Boolean(values.showLanguagesInAbout),
      extras: Boolean(values.showSocialLinksInAbout || values.showContactInAbout || values.showResumeInAbout),
      readMore: values.homepageAboutReadMorePlacement !== "hidden",
      skillsBackground: Boolean(values.homepageAboutSkillsBackground),
      skillsBorder: Boolean(values.homepageAboutSkillsBorder),
      extrasBackground: Boolean(values.homepageAboutExtrasBackground),
      extrasBorder: Boolean(values.homepageAboutExtrasBorder),
    });
  }
  if (group === "aboutPage") {
    return renderAboutLayoutPreview(previewClass, {
      layoutGroup: "aboutPage",
      layout: String(values.aboutPageLayout),
      placement: String(values.aboutPagePortraitPlacement),
      shape: String(values.aboutPagePortraitShape),
      background: String(values.aboutPageBackground),
      portrait: values.showAboutImageOnAboutPage !== false,
      heading: true,
      introduction: true,
      quote: false,
      skills: true,
      languages: true,
      extras: true,
      readMore: false,
      skillsBackground: Boolean(values.aboutPageSkillsBackground),
      skillsBorder: Boolean(values.aboutPageSkillsBorder),
      extrasBackground: Boolean(values.aboutPageExtrasBackground),
      extrasBorder: Boolean(values.aboutPageExtrasBorder),
    });
  }
  if (group === "categories") {
    const layout = String(values.homeCategoryDisplay);
    return `
      <span class="${previewClass} category-layout-preview category-layout-preview-${escapeHtml(layout)} ${values.showCategoryBanners ? "" : "category-preview-no-image"} ${values.showHomeCategorySummary ? "" : "category-preview-no-summary"} ${values.homeCategoryBackground ? "category-preview-framed" : ""}" aria-hidden="true">
        ${values.showCategoryBanners ? "<i></i>" : ""}
        <span><b></b><small></small><small></small>${values.showHomeCategoryTags ? "<em></em>" : ""}${values.showCategoryCounts ? "<i></i>" : ""}</span>
      </span>
    `;
  }
  if (group === "projects") {
    return renderProjectTemplatePreview(template, previewClass);
  }
  if (group === "footer") {
    return renderFooterTemplatePreview(template, previewClass);
  }

  const visualSettings: Record<string, [string, string]> = {
    skills: ["independentSkillsLayout", String(values.independentSkillsLayout)],
    languages: ["independentLanguagesLayout", String(values.independentLanguagesLayout)],
    homepageSkills: ["homepageAboutSkillDisplay", String(values.homepageAboutSkillDisplay)],
    homepageLanguages: ["homepageAboutLanguageLayout", String(values.homepageAboutLanguageLayout)],
    aboutSkills: ["aboutSkillLayout", String(values.aboutSkillLayout)],
    aboutLanguages: ["aboutLanguageLayout", String(values.aboutLanguageLayout)],
    aboutHobbies: ["aboutHobbyLayout", String(values.aboutHobbyLayout)],
    hobbies: ["hobbiesLayout", String(values.hobbiesLayout)],
    experience: ["experienceLayout", String(values.experienceLayout)],
    education: ["educationLayout", String(values.educationLayout)],
    certifications: ["certificationsLayout", String(values.certificationsLayout)],
  };
  const visual = visualSettings[group];
  if (!visual) return `<span class="${previewClass}" aria-hidden="true"></span>`;

  const [name, value] = visual;
  const grouped = values.independentSkillsGrouping === "sections"
    || values.aboutPageSkillGrouping === "sections"
    || values.homepageSkillGrouping === "sections";
  const showGroupDescription = values.independentSkillsShowGroupDescriptions
    ?? values.aboutPageSkillShowGroupDescriptions
    ?? true;
  const optionClasses = [
    grouped ? "template-preview-grouped" : "",
    values.independentSkillsShowProficiency === false
      || values.aboutPageSkillShowProficiency === false
      || values.independentLanguagesShowProficiency === false
      || values.homepageAboutLanguageShowProficiency === false
      || values.aboutPageLanguageShowProficiency === false
      ? "template-preview-no-proficiency"
      : "",
    values.showHobbyImages === false ? "template-preview-text-only" : "",
  ].filter(Boolean).join(" ");

  return `
    <span class="${previewClass} visual-layout-preview visual-layout-preview-${escapeHtml(name)}-${escapeHtml(value)} ${optionClasses}" aria-hidden="true">
      ${grouped
        ? `<span class="preview-group-label"><b></b>${showGroupDescription ? "<small></small>" : ""}</span>`
        : ""}
      ${renderVisualLayoutPreview(name, value, values)}
    </span>
  `;
}

function renderAboutLayoutPreview(
  previewClass: string,
  options: {
    layoutGroup: "homepageAbout" | "aboutPage";
    layout: string;
    placement: string;
    shape: string;
    background: string;
    portrait: boolean;
    heading: boolean;
    introduction: boolean;
    quote: boolean;
    skills: boolean;
    languages: boolean;
    extras: boolean;
    readMore: boolean;
    skillsBackground: boolean;
    skillsBorder: boolean;
    extrasBackground: boolean;
    extrasBorder: boolean;
  },
): string {
  const component = (name: string, visible: boolean) =>
    visible ? `<i class="about-preview-${name}"></i>` : "";
  return `
    <span class="${previewClass} about-layout-preview about-layout-preview-${options.layoutGroup}Layout-${escapeHtml(options.layout)} about-layout-preview-placement-${escapeHtml(options.placement)} about-preview-portrait-shape-${escapeHtml(options.shape)} about-preview-background-${escapeHtml(options.background)} about-preview-no-portrait-${options.portrait ? "off" : "on"} about-preview-skills-${options.skillsBackground ? "on" : "off"}-${options.skillsBorder ? "on" : "off"} about-preview-extras-${options.extrasBackground ? "on" : "off"}-${options.extrasBorder ? "on" : "off"}" aria-hidden="true">
      ${options.portrait ? `<i class="about-preview-portrait"></i>` : ""}
      <span class="about-preview-copy">
        ${options.heading ? "<b></b>" : ""}
        ${options.introduction ? "<small></small><small></small>" : ""}
        <span class="about-preview-features">
          ${component("quote", options.quote)}
          ${component("skills", options.skills)}
          ${component("languages", options.languages)}
          ${component("extras", options.extras)}
          ${component("readmore", options.readMore)}
        </span>
      </span>
    </span>
  `;
}

function renderProjectTemplatePreview(template: LayoutTemplate, previewClass: string): string {
  const id = template.id;
  if (id === "featured") {
    return `
      <span class="${previewClass} project-template-preview project-template-preview-featured" aria-hidden="true">
        <i><em class="project-preview-play"></em></i><span><b></b><small></small><small></small><em></em><em></em></span>
      </span>
    `;
  }
  const featuredGalleryLayout = id === "featured-gallery" ? "[grid-template-columns:repeat(2,_minmax(0,_1fr))]" : "";
  return `
    <span class="${previewClass} project-template-preview project-template-preview-${escapeHtml(id)} ${featuredGalleryLayout}" aria-hidden="true">
      ${Array.from({ length: id === "details" || id === "featured-gallery" ? 2 : 3 }, () => `
        <span class="project-preview-card">
          <i>${id === "gallery" ? "<em class=\"project-preview-play\"></em>" : ""}</i>
          <b></b><small></small>${id === "details" ? "<small></small><em></em>" : ""}
        </span>
      `).join("")}
    </span>
  `;
}

function renderFooterTemplatePreview(template: LayoutTemplate, previewClass: string): string {
  const layout = String(template.values.footerLayout);
  const columns = Number(template.values.footerColumns ?? 3);
  const blocks = Array.from({ length: columns }, () => "<span><b></b><small></small><small></small></span>").join("");
  const direction = String(template.values.footerDirection ?? "columns");
  return `
    <span class="${previewClass} footer-layout-preview footer-layout-preview-${escapeHtml(layout)} footer-template-preview-${escapeHtml(template.id)} footer-template-direction-${escapeHtml(direction)}" style="--preview-footer-columns:${columns}" aria-hidden="true">
      <span class="footer-preview-inner">${blocks}</span>
    </span>
  `;
}

function syncLayoutTemplateSelections(form: HTMLFormElement, settings: Settings): void {
  form.querySelectorAll<HTMLButtonElement>("[data-layout-template]").forEach((button) => {
    const [group, id] = button.dataset.layoutTemplate?.split(":") ?? [];
    const template = group && id ? layoutTemplates[group]?.find((item) => item.id === id) : undefined;
    const selected = Boolean(template && isLayoutTemplateSelected(template, settings));
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function isLayoutTemplateSelected(template: LayoutTemplate, settings: Settings): boolean {
  return Object.entries(template.selection ?? template.values)
    .every(([field, value]) => settings[field as keyof Settings] === value);
}

export function applyLayoutTemplate(form: HTMLFormElement, templateKey: string): void {
  const [group, id] = templateKey.split(":");
  if (!group || !id) return;
  const template = layoutTemplates[group]?.find((item) => item.id === id);
  if (!template) return;
  applySettingsValues(form, template.values);
  syncLayoutTemplateSelections(form, collectSettings(form, starterSettings));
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

function renderVisualLayoutPreview(
  name: string,
  value: string,
  values: Partial<Settings> = {},
): string {
  if (name === "homepageAboutSkillDisplay") {
    if (value === "proficiency-bars") {
      return `
        ${["78%", "54%", "90%"].map((level) => `<span class="preview-skill-bar"><b></b><i style="--preview-skill-level:${level}"></i></span>`).join("")}
      `;
    }
    return `<span class="preview-skill-tags ${values.homepageAboutSkillBubbleColor === "transparent" ? "preview-tags-minimal" : ""}"><i></i><i></i><i></i><i></i></span>`;
  }

  const isSkillsLayout = ["aboutSkillLayout", "independentSkillsLayout"].includes(name);
  const isLanguagesLayout = ["aboutLanguageLayout", "homepageAboutLanguageLayout", "independentLanguagesLayout"].includes(name);
  if (isSkillsLayout || isLanguagesLayout) {
    if (value === "buttons") {
      return `<span class="preview-skill-tags preview-tags-buttons">${Array.from({ length: 4 }, () => "<i></i>").join("")}</span>`;
    }
    const showProficiency = values.independentSkillsShowProficiency
      ?? values.aboutPageSkillShowProficiency
      ?? values.independentLanguagesShowProficiency
      ?? values.homepageAboutLanguageShowProficiency
      ?? values.aboutPageLanguageShowProficiency
      ?? true;
    const showRelatedWork = Boolean(values.independentSkillsShowRelatedWork || values.aboutPageSkillShowRelatedWork);
    if (value === "compact") {
      return Array.from({ length: 3 }, (_, index) => `
        <span class="preview-info-row">
          <b></b>${showProficiency ? "<small></small>" : ""}
          ${isSkillsLayout && showProficiency ? `<i style="--preview-skill-level:${index === 0 ? "78%" : index === 1 ? "54%" : "90%"}"></i>` : ""}
        </span>
      `).join("");
    }
    return Array.from({ length: 3 }, (_, index) => `
      <span class="preview-info-card">
        <b></b>${showProficiency ? "<small></small>" : ""}
        ${isSkillsLayout && showProficiency ? `<i style="--preview-skill-level:${index === 0 ? "78%" : index === 1 ? "54%" : "90%"}"></i>` : ""}
        ${showRelatedWork ? "<em></em>" : ""}
      </span>
    `).join("");
  }
  if (name === "hobbiesLayout" || name === "aboutHobbyLayout") {
    if (name === "hobbiesLayout" && value === "gallery") {
      return Array.from({ length: 3 }, () => `
        <span class="preview-hobby-card">
          <span class="[display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))] [grid-template-rows:repeat(2,_minmax(0,_1fr))] [gap:2px] [min-width:0] [min-height:0]">
            <i class="[display:block] [grid-row:span_2] [min-width:0] [min-height:0] [border-radius:2px] [background:#d7c6b8]"></i>
            <i class="[display:block] [min-width:0] [min-height:0] [border-radius:2px] [background:#d7c6b8]"></i>
            <i class="[display:block] [min-width:0] [min-height:0] [border-radius:2px] [background:#d7c6b8]"></i>
          </span>
          <b></b>
        </span>
      `).join("");
    }
    if (value === "alternating") {
      return `<span class="preview-alternating-row"><i></i><span><b></b><small></small></span></span><span class="preview-alternating-row"><i></i><span><b></b><small></small></span></span>`;
    }
    if (value === "masonry") return "<i></i><i></i><i></i><i></i>";
    if (value === "compact") return "<i></i><i></i><i></i>";
    const showName = values.showHobbyNames !== false;
    const showDescription = values.showHobbyDescriptions !== false;
    return Array.from({ length: 3 }, () => `
      <span class="preview-hobby-card">
        ${values.showHobbyImages === false ? "" : "<i></i>"}
        ${showName ? "<b></b>" : ""}
        ${showDescription ? "<small></small>" : ""}
      </span>
    `).join("");
  }
  if (["experienceLayout", "educationLayout", "certificationsLayout"].includes(name)) {
    if (value === "timeline") return "<i></i><i></i><i></i><i></i>";
    if (value === "compact") {
      return `<span class="preview-compact-entry"><i></i><span><b></b><small></small></span></span><span class="preview-compact-entry"><i></i><span><b></b><small></small></span></span><span class="preview-compact-entry"><i></i><span><b></b><small></small></span></span>`;
    }
    const showDate = name === "certificationsLayout"
      ? values.showCertificationDates !== false
      : name === "experienceLayout"
        ? values.showExperienceDates !== false
        : values.showEducationDates !== false;
    const showOrganization = name === "certificationsLayout"
      ? values.showCertificationIssuer !== false
      : name === "experienceLayout"
        ? values.showExperienceOrganization !== false
        : values.showEducationOrganization !== false;
    const showDescription = name === "certificationsLayout"
      ? values.showCertificationDescription !== false
      : name === "experienceLayout"
        ? values.showExperienceDescription !== false
        : values.showEducationDescription !== false;
    const showEvidence = name === "certificationsLayout"
      ? Boolean(values.showCertificationImages)
      : Boolean(values.showExperienceEvidence || values.showEducationEvidence);
    return Array.from({ length: 2 }, () => `
      <span class="preview-record-card">
        ${showEvidence ? "<i></i>" : ""}
        <span class="preview-record-copy">
          <b></b>${showDate ? "<small></small>" : ""}
          ${showOrganization ? "<small></small>" : ""}
          ${showDescription ? "<em></em><em></em>" : ""}
        </span>
      </span>
    `).join("");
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
      <input type="hidden" name="experienceLayout" value="${settings.experienceLayout}" />
      ${renderLayoutTemplates(settings, "experience")}
      ${renderSettingsSubtopic("Advanced experience layout", `
        <div class="experience-visibility [display:grid] [gap:8px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff]">
          <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400] [.experience-visibility_>_&]:[margin:0]">Choose which details appear in each entry</span>
          ${visibilityToggles}
        </div>
      `)}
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
      <input type="hidden" name="educationLayout" value="${settings.educationLayout}" />
      ${renderLayoutTemplates(settings, "education")}
      ${renderSettingsSubtopic("Advanced education layout", `
        <div class="experience-visibility [display:grid] [gap:8px] [padding:12px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff]">
          <span class="optional [display:inline] [margin-left:5px] [color:#aaa39a] [font-size:9px] [font-weight:400]">Choose which details appear in each entry</span>
          ${visibilityToggles}
        </div>
      `)}
    </div>
  `);
}

function renderHobbiesSettings(settings: Settings): string {
  return renderSettingsGroup("Hobbies", `
    ${renderToggle("showHobbies", "Show hobbies section", settings.showHobbies)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showHobbies">
      <label>Hobbies section heading<input name="hobbiesHeading" value="${escapeHtml(settings.hobbiesHeading)}" maxlength="80" /></label>
      <label>About hobbies<textarea name="hobbiesDescription" rows="3" placeholder="A short introduction to your interests">${escapeHtml(settings.hobbiesDescription)}</textarea></label>
      <input type="hidden" name="hobbiesLayout" value="${settings.hobbiesLayout}" />
      ${renderLayoutTemplates(settings, "hobbies")}
      ${renderSettingsSubtopic("Advanced hobbies layout", `
        <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">Masonry is a media-only gallery; the other styles can show each hobby's name and description.</p>
        <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="hobbiesLayout:cards,gallery,compact,alternating">
          ${renderToggle("showHobbyNames", "Show hobby names", settings.showHobbyNames)}
          ${renderToggle("showHobbyDescriptions", "Show hobby descriptions", settings.showHobbyDescriptions)}
          ${renderToggle("showHobbyImages", "Show hobby images and videos", settings.showHobbyImages)}
        </div>
      `)}
    </div>
  `);
}

function renderCertificationSettings(settings: Settings): string {
  return renderSettingsGroup("Certifications", `
    ${renderToggle("showCertifications", "Show certifications", settings.showCertifications)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showCertifications">
      <label>Certifications section heading<input name="certificationsHeading" value="${escapeHtml(settings.certificationsHeading)}" maxlength="80" /></label>
      <input type="hidden" name="certificationsLayout" value="${settings.certificationsLayout}" />
      ${renderLayoutTemplates(settings, "certifications")}
      ${renderSettingsSubtopic("Advanced certifications layout", `
        <p class="[margin:-4px_0_0] [color:#8f877e] [font-size:10px] [line-height:1.5]">Timeline aligns dates beside each certificate; compact uses a denser list.</p>
        ${renderToggle("showCertificationDates", "Show certification dates", settings.showCertificationDates)}
        ${renderToggle("showCertificationIssuer", "Show certification issuers", settings.showCertificationIssuer)}
        ${renderToggle("showCertificationDescription", "Show certification descriptions", settings.showCertificationDescription)}
        ${renderToggle("showCertificationImages", "Show certification evidence images", settings.showCertificationImages)}
      `)}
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
      <input type="hidden" name="homeProjectDisplay" value="${settings.homeProjectDisplay}" />
      ${renderLayoutTemplates(settings, "projects")}
      ${renderSettingsSubtopic("Project card display and hover", `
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
        ${renderToggle("showProjectReadButton", "Show a read-more button on gallery cards", settings.showProjectReadButton)}
        ${renderToggle("showProjectVideoOnHover", "Autoplay the project's YouTube preview on hover", settings.showProjectVideoOnHover)}
      `)}
      ${renderSettingsSubtopic("Advanced featured project layout", `
        ${renderVisualRadioPicker("featuredProjectLayout", "Featured project layout", [
          ["stacked", "Image above"],
          ["cover-left", "Image left"],
          ["cover-right", "Image right"],
        ], settings.featuredProjectLayout)}
        <label>Text alignment<select name="featuredProjectTextAlignment">${renderSelectOptions(["left", "center", "right"], settings.featuredProjectTextAlignment)}</select></label>
        <label>Projects per row<select name="projectColumns">${projectColumns}</select></label>
      `)}
    </div>
  `);
}

// render category visibility and navigation options.
function renderCategorySettings(settings: Settings): string {
  return renderSettingsGroup("Categories", `
    ${renderToggle("showCategories", "Show categories on the homepage", settings.showCategories)}
    <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="showCategories">
      <input type="hidden" name="homeCategoryDisplay" value="${settings.homeCategoryDisplay}" />
      ${renderLayoutTemplates(settings, "categories")}
      <label>
        Categories section heading
        <input name="categorySectionHeading" value="${escapeHtml(settings.categorySectionHeading)}" maxlength="80" />
      </label>
      ${renderToggle("showCategoryBanners", "Show category banner images", settings.showCategoryBanners)}
      ${renderToggle("homeCategoryBackground", "Show background cards for categories", settings.homeCategoryBackground)}
      ${renderToggle("showHomeCategorySummary", "Show category summaries", settings.showHomeCategorySummary)}
      ${renderToggle("showHomeCategoryTags", "Show category tags", settings.showHomeCategoryTags)}
      ${renderToggle("showCategoryCounts", "Show project counts", settings.showCategoryCounts)}
      ${renderSettingsSubtopic("Advanced category layout", `
        <label class="range-label">Category card height <output data-setting-output="homeCategoryImageHeight">${settings.homeCategoryImageHeight}px</output><input name="homeCategoryImageHeight" type="range" min="120" max="420" step="10" value="${settings.homeCategoryImageHeight}" /></label>
        <label class="range-label">Image width <output data-setting-output="homeCategoryImageWidth">${settings.homeCategoryImageWidth}%</output><input name="homeCategoryImageWidth" type="range" min="20" max="60" step="2" value="${settings.homeCategoryImageWidth}" /></label>
        <label class="range-label">Space between categories <output data-setting-output="homeCategoryGap">${settings.homeCategoryGap}px</output><input name="homeCategoryGap" type="range" min="0" max="32" step="2" value="${settings.homeCategoryGap}" /></label>
      `)}
    </div>
    ${renderSettingsSubtopic("Advanced category options", `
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
    `)}
    ${renderSettingsSubtopic("Category page content", `
      ${renderSettingsSubtopic("Advanced category page layout", `
        ${renderAlignmentControl("categoryPageHeadingAlignment", "Header text alignment", settings.categoryPageHeadingAlignment)}
        <p class="[margin:0] [color:var(--muted)] [font-size:10px]">This aligns the category title and description. The back link remains on the left.</p>
      `)}
      <label>Sub-category layout<select name="categorySubcategoryLayout">${renderSelectOptions(["buttons", "cards", "list"], settings.categorySubcategoryLayout)}</select></label>
      ${renderToggle("showCategoryTags", "Show tags and skills on category pages", settings.showCategoryTags)}
      <div class="conditional-settings [display:grid] [gap:18px]" data-visible-when="showCategoryTags">
        <label>Category tags heading<input name="categoryTagsHeading" value="${escapeHtml(settings.categoryTagsHeading)}" maxlength="60" /></label>
      </div>
      <label>Featured work heading<input name="featuredWorkHeading" value="${escapeHtml(settings.featuredWorkHeading)}" maxlength="80" /></label>
      <label>Project gallery heading<input name="categoryGalleryHeading" value="${escapeHtml(settings.categoryGalleryHeading)}" maxlength="80" /></label>
    `)}
  `);
}

// render footer layout, links, and contact options.
function renderFooterSettings(settings: Settings): string {
  const columnOptions = [2, 3, 4].map((count) => `
    <option value="${count}" ${settings.footerColumns === count ? "selected" : ""}>${count} ${count === 1 ? "column" : "columns"}</option>
  `).join("");

  return renderSettingsGroup("Footer", `
    ${renderAlignmentControl("footerAlignment", "Footer text alignment", settings.footerAlignment)}
    <input type="hidden" name="footerLayout" value="${settings.footerLayout}" />
    ${renderLayoutTemplates(settings, "footer")}
    ${renderSettingsSubtopic("Advanced footer layout", `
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
    `)}
    ${renderSettingsSubtopic("Advanced footer options", `
      ${renderToggle("useCustomFooterRadius", "Use custom footer corner rounding", settings.useCustomFooterRadius)}
      <div class="conditional-settings [&[hidden]]:[display:none] [display:grid] [gap:13px]" data-visible-when="useCustomFooterRadius">
        <label class="range-label [grid-template-columns:1fr_auto] [align-items:center] [&_input]:[grid-column:1_/_-1] [&_input]:[width:100%] [&_input]:[accent-color:var(--accent)]">
          Footer corner rounding
          <output>${settings.footerRadius}px</output>
          <input name="footerRadius" type="range" min="0" max="48" step="2" value="${settings.footerRadius}" />
        </label>
      </div>
    `)}
    ${renderSettingsSubtopic("Footer content", `
      ${renderToggle("showFooterQuickLinks", "Show quick links", settings.showFooterQuickLinks)}
      ${renderToggle("showFooterCategories", "Show category links", settings.showFooterCategories)}
      ${renderToggle("showFooterQuote", "Show a quote", settings.showFooterQuote)}
      <div class="conditional-settings [display:grid] [gap:18px]" data-visible-when="showFooterQuote">
        <label>Footer quote<textarea name="footerQuote" rows="2" placeholder="A short line you would like to leave visitors with">${escapeHtml(settings.footerQuote)}</textarea></label>
      </div>
      ${renderToggle("showFooterContact", "Show contact details", settings.showFooterContact)}
      <div class="conditional-settings [display:grid] [gap:18px]" data-visible-when="showFooterContact">
        <label>Contact label<input name="footerContactText" value="${escapeHtml(settings.footerContactText)}" maxlength="60" /></label>
        <label>Additional contact details<textarea name="footerContactDetails" rows="2" placeholder="Anything else visitors should know">${escapeHtml(settings.footerContactDetails)}</textarea></label>
      </div>
      ${renderToggle("showFooterBranding", "Show creator credit", settings.showFooterBranding)}
      <div class="conditional-settings [display:grid] [gap:18px]" data-visible-when="showFooterBranding">
      </div>
      ${renderToggle("showSocialLinksInFooter", "Show social links in footer", settings.showSocialLinksInFooter)}
      ${renderToggle("showResumeInFooter", "Show resume button in footer", settings.showResumeInFooter)}
    `)}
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

function renderSettingsSubtopic(title: string, content: string, open = false): string {
  return `
    <details class="settings-subtopic" ${open ? "open" : ""}>
      <summary class="${editorStyles.sectionTitleClasses}">
        <h3>${title}</h3>
        <i aria-hidden="true"></i>
      </summary>
      <div class="settings-subtopic-content">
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
    showAboutHeading: checkboxValue("showAboutHeading", settings.showAboutHeading),
    aboutText: String(data.get("aboutText") || "").trim(),
    showAboutText: checkboxValue("showAboutText", settings.showAboutText),
    homepageAboutQuote: String(data.get("homepageAboutQuote") ?? "").trim(),
    homepageAboutQuoteAttribution: String(data.get("homepageAboutQuoteAttribution") ?? "").trim(),
    showHomepageAboutQuote: checkboxValue("showHomepageAboutQuote", settings.showHomepageAboutQuote),
    referencesPageTitle: String(data.get("referencesPageTitle") || settings.referencesPageTitle).trim(),
    referencesPageDescription: String(data.get("referencesPageDescription") ?? settings.referencesPageDescription).trim(),
    referencesPageLayout: String(data.get("referencesPageLayout") || settings.referencesPageLayout) as Settings["referencesPageLayout"],
    referencesPageShowIntroduction: checkboxValue("referencesPageShowIntroduction", settings.referencesPageShowIntroduction),
    referencesPageShowDate: checkboxValue("referencesPageShowDate", settings.referencesPageShowDate),
    referencesPageHeadingAlignment: String(data.get("referencesPageHeadingAlignment") || settings.referencesPageHeadingAlignment) as Settings["referencesPageHeadingAlignment"],
    showRecommendations: checkboxValue("showRecommendations", settings.showRecommendations),
    showHomepageBanner: data.get("showHomepageBanner") === "on",
    homepageBanner: data.get("removeHomepageBanner") === "on" ? "" : String(data.get("homepageBannerStored") || settings.homepageBanner),
    homepageBannerHeight: Number(data.get("homepageBannerHeight") || settings.homepageBannerHeight),
    homepageBannerPositionX: Number(data.get("homepageBannerPositionX") ?? settings.homepageBannerPositionX),
    homepageBannerPositionY: Number(data.get("homepageBannerPositionY") ?? settings.homepageBannerPositionY),
    showAbout: data.get("showAbout") === "on",
    showAboutImage: checkboxValue("showAboutImage", settings.showAboutImage),
    aboutTextAlignment: String(data.get("aboutTextAlignment") || settings.aboutTextAlignment) as Settings["aboutTextAlignment"],
    aboutReadMoreStyle: String(data.get("aboutReadMoreStyle") || settings.aboutReadMoreStyle) as Settings["aboutReadMoreStyle"],
    aboutSkillLayout: String(data.get("aboutSkillLayout") || settings.aboutSkillLayout) as Settings["aboutSkillLayout"],
    aboutLanguageLayout: String(data.get("aboutLanguageLayout") || settings.aboutLanguageLayout) as Settings["aboutLanguageLayout"],
    aboutHobbyLayout: String(data.get("aboutHobbyLayout") || settings.aboutHobbyLayout) as Settings["aboutHobbyLayout"],
    aboutPageSkillShowProficiency: checkboxValue("aboutPageSkillShowProficiency", settings.aboutPageSkillShowProficiency),
    aboutPageSkillShowRelatedWork: checkboxValue("aboutPageSkillShowRelatedWork", settings.aboutPageSkillShowRelatedWork),
    aboutPageSkillShowGroupDescriptions: checkboxValue("aboutPageSkillShowGroupDescriptions", settings.aboutPageSkillShowGroupDescriptions),
    aboutPageShowSkillsHeading: checkboxValue("aboutPageShowSkillsHeading", settings.aboutPageShowSkillsHeading),
    aboutPageShowLanguagesHeading: checkboxValue("aboutPageShowLanguagesHeading", settings.aboutPageShowLanguagesHeading),
    aboutPageLanguageShowProficiency: checkboxValue("aboutPageLanguageShowProficiency", settings.aboutPageLanguageShowProficiency),
    aboutPageLayout: String(data.get("aboutPageLayout") || settings.aboutPageLayout) as Settings["aboutPageLayout"],
    aboutPageTextAlignment: String(data.get("aboutPageTextAlignment") || settings.aboutPageTextAlignment) as Settings["aboutPageTextAlignment"],
    aboutPageSectionGap: Number(data.get("aboutPageSectionGap") ?? settings.aboutPageSectionGap),
    aboutPageBackground: String(data.get("aboutPageBackground") || settings.aboutPageBackground) as Settings["aboutPageBackground"],
    aboutPagePortraitPlacement: String(data.get("aboutPagePortraitPlacement") || settings.aboutPagePortraitPlacement) as Settings["aboutPagePortraitPlacement"],
    aboutPagePortraitWidth: Number(data.get("aboutPagePortraitWidth") ?? settings.aboutPagePortraitWidth),
    aboutPagePortraitHeight: Number(data.get("aboutPagePortraitHeight") ?? settings.aboutPagePortraitHeight),
    aboutPagePortraitScale: Number(data.get("aboutPagePortraitScale") ?? settings.aboutPagePortraitScale),
    aboutPagePortraitShape: String(data.get("aboutPagePortraitShape") || settings.aboutPagePortraitShape) as Settings["aboutPagePortraitShape"],
    aboutPageMinHeight: Number(data.get("aboutPageMinHeight") ?? settings.aboutPageMinHeight),
    aboutPageTextMaxHeight: Number(data.get("aboutPageTextMaxHeight") ?? settings.aboutPageTextMaxHeight),
    aboutPageExtrasColumns: checkboxValue("aboutPageExtrasColumns", settings.aboutPageExtrasColumns),
    aboutPageSkillsBackground: checkboxValue("aboutPageSkillsBackground", settings.aboutPageSkillsBackground),
    aboutPageSkillsBorder: checkboxValue("aboutPageSkillsBorder", settings.aboutPageSkillsBorder),
    aboutPageExtrasBackground: checkboxValue("aboutPageExtrasBackground", settings.aboutPageExtrasBackground),
    aboutPageExtrasBorder: checkboxValue("aboutPageExtrasBorder", settings.aboutPageExtrasBorder),
    homepageAboutLayout: String(data.get("homepageAboutLayout") || settings.homepageAboutLayout) as Settings["homepageAboutLayout"],
    homepageAboutBackground: String(data.get("homepageAboutBackground") || settings.homepageAboutBackground) as Settings["homepageAboutBackground"],
    homepageAboutSectionGap: Number(data.get("homepageAboutSectionGap") ?? settings.homepageAboutSectionGap),
    homepageAboutPortraitPlacement: String(data.get("homepageAboutPortraitPlacement") || settings.homepageAboutPortraitPlacement) as Settings["homepageAboutPortraitPlacement"],
    homepageAboutPortraitHeight: Number(data.get("homepageAboutPortraitHeight") ?? settings.homepageAboutPortraitHeight),
    homepageAboutPortraitScale: Number(data.get("homepageAboutPortraitScale") ?? settings.homepageAboutPortraitScale),
    homepageAboutPortraitShape: String(data.get("homepageAboutPortraitShape") || settings.homepageAboutPortraitShape) as Settings["homepageAboutPortraitShape"],
    homepageAboutExtrasColumns: checkboxValue("homepageAboutExtrasColumns", settings.homepageAboutExtrasColumns),
    homepageAboutReadMorePlacement: String(data.get("homepageAboutReadMorePlacement") || settings.homepageAboutReadMorePlacement) as Settings["homepageAboutReadMorePlacement"],
    homepageAboutReadMoreCustomStyle: checkboxValue("homepageAboutReadMoreCustomStyle", settings.homepageAboutReadMoreCustomStyle),
    homepageAboutReadMoreBackground: String(data.get("homepageAboutReadMoreBackground") || settings.homepageAboutReadMoreBackground),
    homepageAboutReadMoreTextColor: String(data.get("homepageAboutReadMoreTextColor") || settings.homepageAboutReadMoreTextColor),
    homepageAboutColumns: Number(data.get("homepageAboutColumns") || settings.homepageAboutColumns) as Settings["homepageAboutColumns"],
    homepageAboutPortraitWidth: Number(data.get("homepageAboutPortraitWidth") ?? settings.homepageAboutPortraitWidth),
    homepageAboutSkillsBackground: checkboxValue("homepageAboutSkillsBackground", settings.homepageAboutSkillsBackground),
    homepageAboutSkillsBorder: checkboxValue("homepageAboutSkillsBorder", settings.homepageAboutSkillsBorder),
    homepageAboutExtrasBackground: checkboxValue("homepageAboutExtrasBackground", settings.homepageAboutExtrasBackground),
    homepageAboutExtrasBorder: checkboxValue("homepageAboutExtrasBorder", settings.homepageAboutExtrasBorder),
    homepageAboutMinHeight: Number(data.get("homepageAboutMinHeight") ?? settings.homepageAboutMinHeight),
    homepageAboutTextMaxHeight: Number(data.get("homepageAboutTextMaxHeight") ?? settings.homepageAboutTextMaxHeight),
    homepageAboutSkillDisplay: String(data.get("homepageAboutSkillDisplay") || settings.homepageAboutSkillDisplay) as Settings["homepageAboutSkillDisplay"],
    homepageAboutSkillShowProficiency: checkboxValue("homepageAboutSkillShowProficiency", settings.homepageAboutSkillShowProficiency),
    homepageAboutSkillBubbleColor: String(data.get("homepageAboutSkillBubbleColor") || settings.homepageAboutSkillBubbleColor) as Settings["homepageAboutSkillBubbleColor"],
    homepageAboutSkillGap: Number(data.get("homepageAboutSkillGap") ?? settings.homepageAboutSkillGap),
    homepageSkillGrouping: String(data.get("homepageSkillGrouping") || settings.homepageSkillGrouping) as Settings["homepageSkillGrouping"],
    homepageAboutSkillButtonAlignment: String(data.get("homepageAboutSkillButtonAlignment") || settings.homepageAboutSkillButtonAlignment) as Settings["homepageAboutSkillButtonAlignment"],
    showLanguagesInAbout: checkboxValue("showLanguagesInAbout", settings.showLanguagesInAbout),
    homepageAboutLanguageLayout: String(data.get("homepageAboutLanguageLayout") || settings.homepageAboutLanguageLayout) as Settings["homepageAboutLanguageLayout"],
    homepageAboutShowLanguagesHeading: checkboxValue("homepageAboutShowLanguagesHeading", settings.homepageAboutShowLanguagesHeading),
    homepageAboutLanguageShowProficiency: checkboxValue("homepageAboutLanguageShowProficiency", settings.homepageAboutLanguageShowProficiency),
    showIndependentSkillsSection: checkboxValue("showIndependentSkillsSection", settings.showIndependentSkillsSection),
    independentSkillsHeading: String(data.get("independentSkillsHeading") ?? settings.independentSkillsHeading).trim(),
    independentSkillsShowHeading: checkboxValue("independentSkillsShowHeading", settings.independentSkillsShowHeading),
    independentSkillsLayout: String(data.get("independentSkillsLayout") || settings.independentSkillsLayout) as Settings["independentSkillsLayout"],
    independentSkillsGrouping: String(data.get("independentSkillsGrouping") || settings.independentSkillsGrouping) as Settings["independentSkillsGrouping"],
    independentSkillsButtonAlignment: String(data.get("independentSkillsButtonAlignment") || settings.independentSkillsButtonAlignment) as Settings["independentSkillsButtonAlignment"],
    independentSkillsShowProficiency: checkboxValue("independentSkillsShowProficiency", settings.independentSkillsShowProficiency),
    independentSkillsShowRelatedWork: checkboxValue("independentSkillsShowRelatedWork", settings.independentSkillsShowRelatedWork),
    independentSkillsShowGroupDescriptions: checkboxValue("independentSkillsShowGroupDescriptions", settings.independentSkillsShowGroupDescriptions),
    showIndependentLanguagesSection: checkboxValue("showIndependentLanguagesSection", settings.showIndependentLanguagesSection),
    independentLanguagesHeading: String(data.get("independentLanguagesHeading") ?? settings.independentLanguagesHeading).trim(),
    independentLanguagesShowHeading: checkboxValue("independentLanguagesShowHeading", settings.independentLanguagesShowHeading),
    independentLanguagesLayout: String(data.get("independentLanguagesLayout") || settings.independentLanguagesLayout) as Settings["independentLanguagesLayout"],
    independentLanguagesShowProficiency: checkboxValue("independentLanguagesShowProficiency", settings.independentLanguagesShowProficiency),
    flexibleLayout: checkboxValue("flexibleLayout", settings.flexibleLayout),
    showContactPage: checkboxValue("showContactPage", settings.showContactPage),
    contactPageTitle: String(data.get("contactPageTitle") || settings.contactPageTitle).trim(),
    contactPageText: String(data.get("contactPageText") || "").trim(),
    contactPageHeadingAlignment: String(data.get("contactPageHeadingAlignment") || settings.contactPageHeadingAlignment) as Settings["contactPageHeadingAlignment"],
    contactPageShowEmail: checkboxValue("contactPageShowEmail", settings.contactPageShowEmail),
    contactPageShowPhone: checkboxValue("contactPageShowPhone", settings.contactPageShowPhone),
    contactPageShowLocation: checkboxValue("contactPageShowLocation", settings.contactPageShowLocation),
    contactPageShowSocials: checkboxValue("contactPageShowSocials", settings.contactPageShowSocials),
    contactPageShowForm: checkboxValue("contactPageShowForm", settings.contactPageShowForm),
    showAboutPageSkills: checkboxValue("showAboutPageSkills", settings.showAboutPageSkills),
    aboutPageSkillGrouping: String(data.get("aboutPageSkillGrouping") || settings.aboutPageSkillGrouping) as Settings["aboutPageSkillGrouping"],
    aboutPageSkillButtonAlignment: String(data.get("aboutPageSkillButtonAlignment") || settings.aboutPageSkillButtonAlignment) as Settings["aboutPageSkillButtonAlignment"],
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
    categoryPageHeadingAlignment: String(data.get("categoryPageHeadingAlignment") || settings.categoryPageHeadingAlignment) as Settings["categoryPageHeadingAlignment"],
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
    categorySubcategoryLayout: String(data.get("categorySubcategoryLayout") || settings.categorySubcategoryLayout) as Settings["categorySubcategoryLayout"],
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
    footerLayout: String(data.get("footerLayout") || settings.footerLayout) as Settings["footerLayout"],
    footerAlignment: String(data.get("footerAlignment") || settings.footerAlignment) as TextAlignment,
    footerColumns: Number(data.get("footerColumns") || settings.footerColumns) as Settings["footerColumns"],
    footerDirection: String(data.get("footerDirection") || settings.footerDirection) as Settings["footerDirection"],
    useCustomFooterRadius: data.get("useCustomFooterRadius") === "on",
    footerRadius: Number(data.get("footerRadius") ?? settings.footerRadius),
    bodyFont: String(data.get("bodyFont") || settings.bodyFont) as Settings["bodyFont"],
    headingFont: String(data.get("headingFont") || settings.headingFont) as Settings["headingFont"],
    contentWidth: Number(data.get("contentWidth") ?? settings.contentWidth),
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
    navBrandAlignment: String(data.get("navBrandAlignment") || settings.navBrandAlignment) as Settings["navBrandAlignment"],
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
    showAboutPageQuote: data.get("showAboutPageQuote") === "on",
    showAboutPageIntroduction: data.get("showAboutPageIntroduction") === "on",
    showAboutImageOnAboutPage: data.get("showAboutImageOnAboutPage") === "on",
    aboutPageLayout: String(data.get("aboutPageLayout") || settings.aboutPageLayout) as Settings["aboutPageLayout"],
    aboutPageTextAlignment: String(data.get("aboutPageTextAlignment") || settings.aboutPageTextAlignment) as Settings["aboutPageTextAlignment"],
    aboutPageSectionGap: Number(data.get("aboutPageSectionGap") ?? settings.aboutPageSectionGap),
    aboutPageContentBackground: form.querySelector('[name="aboutPageContentBackground"]')
      ? data.get("aboutPageContentBackground") === "on"
      : settings.aboutPageContentBackground,
    aboutPagePortraitPlacement: String(data.get("aboutPagePortraitPlacement") || settings.aboutPagePortraitPlacement) as Settings["aboutPagePortraitPlacement"],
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
    syncLayoutTemplateSelections(form, settings);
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
      ["homepageAboutPortraitHeight", "px"],
      ["homepageAboutPortraitScale", "%"],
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
    const contentWidthValue = form.querySelector<HTMLElement>("[data-content-width-value]");
    if (contentWidthValue) contentWidthValue.textContent = `${settings.contentWidth}px`;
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
    "--content-width": `${settings.contentWidth}px`,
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
      if (source instanceof HTMLInputElement && source.type === "hidden") {
        return expectedValues
          ? expectedValues.split(",").includes(source.value)
          : Boolean(source.value);
      }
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
        inputs.forEach((input) => {
          input.checked = Array.isArray(value) ? selected.has(input.value) : Boolean(value);
        });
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
  const templateByLayout: Record<Settings["homepageLayout"], Partial<Settings>> = {
    editorial: { homepageLayout: "editorial", heroAlignment: "left", heroSpaceAbove: 100, heroSpaceBelow: 80 },
    centered: { homepageLayout: "centered", heroAlignment: "center", heroSpaceAbove: 115, heroSpaceBelow: 90 },
    split: { homepageLayout: "split", heroAlignment: "right", heroSpaceAbove: 90, heroSpaceBelow: 60 },
    minimal: { homepageLayout: "minimal", heroAlignment: "left", heroSpaceAbove: 55, heroSpaceBelow: 45 },
  };
  applySettingsValues(form, templateByLayout[layout]);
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
