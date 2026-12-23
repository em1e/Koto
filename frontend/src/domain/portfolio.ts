export type ProofBlock = {
  type: "paragraph" | "heading" | "image" | "youtube" | "youtube-playlist" | "spotify" | "button";
  value: string;
  label?: string;
  url?: string;
  imageFit?: "cover" | "contain";
  imageHeight?: number;
  imagePositionX?: number;
  imagePositionY?: number;
};

export type Category = {
  id: string;
  name: string;
  summary: string;
  description: string;
  parentId: string;
  visible?: boolean;
  featuredProjectIds?: string[];
  skillIds?: string[];
  banner?: string;
  bannerPositionX: number;
  bannerPositionY: number;
  media?: ProofBlock[];
  photoGalleryLayout?: "grid" | "masonry" | "strip";
};

export type Project = {
  id: string;
  title: string;
  description: string;
  date: string;
  startDate?: string;
  endDate?: string;
  categoryIds: string[];
  skillIds?: string[];
  tags: string[];
  cover: string;
  coverPositionX: number;
  coverPositionY: number;
  popupCoverHeight?: number;
  popupLinkButtonPosition?: "top" | "story";
  proof: ProofBlock[];
};

export type Experience = {
  id: string;
  role: string;
  organization: string;
  location: string;
  categoryIds: string[];
  skillIds?: string[];
  startDate: string;
  endDate: string;
  description: string;
  evidenceImages: string[];
};

export type Education = {
  id: string;
  institution: string;
  qualification: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  evidenceImages: string[];
  skillIds?: string[];
};

export type Hobby = {
  id: string;
  name: string;
  description: string;
  images: string[];
  bannerImageIndex?: number;
  videos: string[];
};

export type Certification = {
  id: string;
  name: string;
  issuer: string;
  date: string;
  description: string;
  categoryIds: string[];
  skillIds?: string[];
  evidenceImages: string[];
  evidenceUrl?: string;
};

export type CustomSection = {
  id: string;
  title: string;
  body: string;
};

export type Skill = {
  id: string;
  name: string;
  proficiency: number;
  sectionId: string;
};

export type SkillSection = {
  id: string;
  name: string;
  description: string;
  showOnHomepage: boolean;
  showOnAboutPage: boolean;
};

export type LanguageProficiency = "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | "fluent" | "native" | "native-rusty";

export type Language = {
  id: string;
  name: string;
  proficiency: LanguageProficiency;
};

export type SocialLink = {
  platform?: "GitHub" | "LinkedIn" | "Instagram" | "YouTube" | "TikTok" | "Pinterest" | "Discord" | "Linktree" | "Other" | "Behance";
  label: string;
  url: string;
};

export type ProjectTemplate = {
  id: string;
  name: string;
  title: string;
  description: string;
  tags: string[];
  proof: ProofBlock[];
};

export type AppearanceTemplate = {
  id: string;
  name: string;
  settings: Partial<Settings>;
};

export type Reference = {
  id: string;
  authorName: string;
  authorPicture: string;
  content: string;
  categoryIds: string[];
  visible: boolean;
  showOnHomepage: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type HomeProjectDisplay = "featured-expanded" | "featured-gallery" | "all-gallery";
export type ExperienceLayout = "timeline" | "cards" | "compact";
export type PortfolioFont = "sans" | "serif" | "mono" | "comfortaa" | "courier-new" | "comic-sans-ms" | "amatic-sc";
export type TextAlignment = "left" | "center" | "right";

export type Settings = {
  title: string;
  subtitle: string;
  heroEyebrow: string;
  showHeroEyebrow: boolean;
  heroTitle: string;
  showHeroTitle: boolean;
  heroDescription: string;
  showHeroDescription: boolean;
  aboutTitle: string;
  showAboutHeading: boolean;
  aboutText: string;
  showAboutText: boolean;
  homepageAboutQuote: string;
  homepageAboutQuoteAttribution: string;
  showHomepageAboutQuote: boolean;
  aboutPageTitle: string;
  showAboutPageHeading: boolean;
  aboutPageText: string;
  aboutPageQuote: string;
  aboutPageQuoteAttribution: string;
  showAboutPageQuote: boolean;
  referencesPageTitle: string;
  referencesPageDescription: string;
  referencesPageLayout: "cards" | "list";
  referencesPageShowIntroduction: boolean;
  referencesPageShowDate: boolean;
  referencesPageHeadingAlignment: TextAlignment;
  showRecommendations: boolean;
  showAboutPageIntroduction: boolean;
  showHobbyGalleryOnAboutPage: boolean;
  showAboutImageOnAboutPage: boolean;
  aboutPageHeadingAlignment: TextAlignment;
  aboutPageTextAlignment: TextAlignment;
  aboutPageSectionHeadingAlignment: TextAlignment;
  aboutPageSkillsHeading: string;
  aboutPageShowSkillsHeading: boolean;
  aboutPageSkillGrouping: "flat" | "sections";
  aboutPageSkillButtonAlignment: TextAlignment;
  aboutPageSkillShowProficiency: boolean;
  aboutPageSkillShowRelatedWork: boolean;
  aboutPageSkillShowGroupDescriptions: boolean;
  aboutPageLanguagesHeading: string;
  aboutPageShowLanguagesHeading: boolean;
  aboutPageLanguageShowProficiency: boolean;
  aboutPageHobbiesHeading: string;
  aboutPageLayout: "in-containers" | "portrait-left" | "portrait-right" | "portrait-top" | "text-first";
  aboutPageSectionGap: number;
  aboutPageBackground: "text" | "section" | "none";
  aboutPageContentBackground: boolean;
  aboutPagePortraitPlacement: "layout" | "left" | "right" | "top";
  aboutPagePortraitWidth: number;
  aboutPagePortraitHeight: number;
  aboutPagePortraitScale: number;
  aboutPagePortraitShape: "original" | "square" | "circle";
  aboutPageMinHeight: number;
  aboutPageTextMaxHeight: number;
  aboutPageExtrasColumns: boolean;
  aboutPageSkillsBackground: boolean;
  aboutPageSkillsBorder: boolean;
  aboutPageExtrasBackground: boolean;
  aboutPageExtrasBorder: boolean;
  aboutTextAlignment: TextAlignment;
  aboutSkillLayout: "cards" | "compact" | "buttons";
  aboutHobbyLayout: "masonry" | "cards" | "compact";
  homepageAboutLayout: "in-containers" | "portrait-left" | "portrait-top" | "portrait-right" | "text-first";
  aboutReadMoreStyle: "link" | "button";
  homepageAboutBackground: "text" | "section" | "none";
  homepageAboutSectionGap: number;
  homepageAboutPortraitPlacement: "layout" | "left" | "right" | "top";
  homepageAboutExtrasColumns: boolean;
  homepageAboutReadMorePlacement: "under-extras" | "new-row" | "hidden";
  homepageAboutReadMoreCustomStyle: boolean;
  homepageAboutReadMoreBackground: string;
  homepageAboutReadMoreTextColor: string;
  homepageAboutColumns: 1 | 2 | 3;
  homepageAboutPortraitWidth: number;
  homepageAboutPortraitHeight: number;
  homepageAboutPortraitScale: number;
  homepageAboutPortraitShape: "original" | "square" | "circle";
  homepageAboutMinHeight: number;
  homepageAboutTextMaxHeight: number;
  homepageAboutSkillsBackground: boolean;
  homepageAboutSkillsBorder: boolean;
  homepageAboutExtrasBackground: boolean;
  homepageAboutExtrasBorder: boolean;
  homepageAboutSkillDisplay: "bubbles" | "proficiency-bars";
  homepageAboutSkillShowProficiency: boolean;
  homepageAboutSkillBubbleColor: "surface" | "accent" | "transparent";
  homepageAboutSkillGap: number;
  homepageSkillGrouping: "flat" | "sections";
  homepageAboutSkillButtonAlignment: TextAlignment;
  showLanguagesInAbout: boolean;
  homepageAboutLanguageLayout: "cards" | "compact" | "buttons";
  homepageAboutShowLanguagesHeading: boolean;
  homepageAboutLanguageShowProficiency: boolean;
  showAboutImage: boolean;
  showAboutPageSkills: boolean;
  showAboutPageLanguages: boolean;
  aboutLanguageLayout: "cards" | "compact" | "buttons";
  languagesHeading: string;
  languages: Language[];
  showAbout: boolean;
  showSkills: boolean;
  skills: string[];
  skillCatalog: Skill[];
  skillSections: SkillSection[];
  skillsHeading: string;
  showSkillsHeading: boolean;
  showIndependentSkillsSection: boolean;
  independentSkillsHeading: string;
  independentSkillsShowHeading: boolean;
  independentSkillsLayout: "cards" | "compact" | "buttons";
  independentSkillsGrouping: "flat" | "sections";
  independentSkillsButtonAlignment: TextAlignment;
  independentSkillsShowProficiency: boolean;
  independentSkillsShowRelatedWork: boolean;
  independentSkillsShowGroupDescriptions: boolean;
  showIndependentLanguagesSection: boolean;
  independentLanguagesHeading: string;
  independentLanguagesShowHeading: boolean;
  independentLanguagesLayout: "cards" | "compact" | "buttons";
  independentLanguagesShowProficiency: boolean;
  showCategoryTags: boolean;
  categoryTagsHeading: string;
  showCategoryTagsHeading: boolean;
  categoryTagsHeadingAlignment: TextAlignment;
  categoryPageSpacing: number;
  featuredWorkHeading: string;
  showFeaturedWorkHeading: boolean;
  categoryGalleryHeading: string;
  showCategoryGalleryHeading: boolean;
  categoryGalleryHeadingAlignment: TextAlignment;
  categorySectionHeading: string;
  showCategorySectionHeading: boolean;
  categorySectionHeadingAlignment: TextAlignment;
  categoryPageHeadingAlignment: TextAlignment;
  projectSectionHeading: string;
  showProjectSectionHeading: boolean;
  projectSectionHeadingAlignment: TextAlignment;
  aboutHeadingAlignment: TextAlignment;
  skillsHeadingAlignment: TextAlignment;
  experienceHeadingAlignment: TextAlignment;
  featuredWorkHeadingAlignment: TextAlignment;
  showExperience: boolean;
  experience: Experience[];
  experienceHeading: string;
  showExperienceHeading: boolean;
  education: Education[];
  showEducation: boolean;
  educationHeading: string;
  showEducationHeading: boolean;
  educationHeadingAlignment: TextAlignment;
  educationLayout: ExperienceLayout;
  showEducationDates: boolean;
  showEducationOrganization: boolean;
  showEducationLocation: boolean;
  showEducationDescription: boolean;
  showEducationEvidence: boolean;
  hobbies: Hobby[];
  showHobbies: boolean;
  hobbiesHeading: string;
  showHobbiesHeading: boolean;
  hobbiesHeadingAlignment: TextAlignment;
  hobbiesDescription: string;
  hobbiesLayout: "cards" | "gallery" | "compact" | "alternating" | "masonry";
  showHobbyNames: boolean;
  showHobbyDescriptions: boolean;
  showHobbyImages: boolean;
  certifications: Certification[];
  showCertifications: boolean;
  certificationsHeading: string;
  showCertificationsHeading: boolean;
  certificationsHeadingAlignment: TextAlignment;
  certificationsLayout: ExperienceLayout;
  showCertificationDates: boolean;
  showCertificationIssuer: boolean;
  showCertificationDescription: boolean;
  showCertificationImages: boolean;
  globalHeadingAlignment: TextAlignment;
  useSectionAlignmentOverrides: boolean;
  density: "compact" | "balanced" | "airy" | "custom";
  homeSectionOrder: string[];
  customSections: CustomSection[];
  socialLinks: SocialLink[];
  showSocialLinksInAbout: boolean;
  showSocialLinksOnAboutPage: boolean;
  showSocialLinksInFooter: boolean;
  resumePdf: string;
  resumeFilename: string;
  resumeLabel: string;
  showResumeInAbout: boolean;
  showResumeOnAboutPage: boolean;
  showResumeInFooter: boolean;
  showContactInAbout: boolean;
  showContactOnAboutPage: boolean;
  backgroundOverlay: number;
  backgroundBlur: number;
  cardHoverEffect: "none" | "zoom" | "glow";
  includeExperienceEvidenceInCategoryImages: boolean;
  includeProjectEvidenceInCategoryImages: boolean;
  homepageLayout: "editorial" | "centered" | "split" | "minimal";
  showProfilePicture: boolean;
  profilePicture: string;
  showHomepageBanner: boolean;
  homepageBanner: string;
  homepageBannerHeight: number;
  homepageBannerPositionX: number;
  homepageBannerPositionY: number;
  heroSpaceAbove: number;
  heroSpaceBelow: number;
  heroAlignment: "left" | "center" | "right";
  showCategories: boolean;
  homeCategoryDisplay: "image-left" | "image-right";
  categorySubcategoryLayout: "buttons" | "cards" | "list";
  homeCategoryBackground: boolean;
  homeCategoryImageHeight: number;
  homeCategoryImageWidth: number;
  homeCategoryGap: number;
  showCategoryBanners: boolean;
  showHomeCategorySummary: boolean;
  showHomeCategoryTags: boolean;
  showProjects: boolean;
  showProjectBanners: boolean;
  homeProjectDisplay: HomeProjectDisplay;
  homeFeaturedProjectIds: string[];
  featuredProjectLayout: "stacked" | "cover-left" | "cover-right";
  featuredProjectTextAlignment: TextAlignment;
  showProjectDates: boolean;
  projectDateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD" | "MM/YY" | "MM-YYYY" | "MM.YYYY" | "MMM YYYY" | "YYYY";
  showProjectTags: boolean;
  showCategoryFeaturedCover: boolean;
  showCategoryFeaturedDescription: boolean;
  showCategoryFeaturedStory: boolean;
  showCategoryFeaturedDates: boolean;
  showCategoryFeaturedTags: boolean;
  showCategoryCounts: boolean;
  showSubcategoriesInNav: boolean;
  navShowHome: boolean;
  navShowAbout: boolean;
  navShowCategories: boolean;
  showContact: boolean;
  contactEmail: string;
  contactCity: string;
  contactPhone: string;
  portfolioPath: string;
  showFooterBranding: boolean;
  showFooterCategories: boolean;
  showFooterQuickLinks: boolean;
  showFooterQuote: boolean;
  footerQuote: string;
  showFooterContact: boolean;
  footerContactText: string;
  footerContactDetails: string;
  footerCreditText: string;
  footerLayout: "full-width" | "floating" | "rounded";
  footerAlignment: TextAlignment;
  footerDirection: "row" | "columns";
  footerColumns: 1 | 2 | 3 | 4;
  useCustomFooterRadius: boolean;
  footerRadius: number;
  experienceLayout: ExperienceLayout;
  showExperienceDates: boolean;
  showExperienceOrganization: boolean;
  showExperienceLocation: boolean;
  showExperienceDescription: boolean;
  showExperienceEvidence: boolean;
  bodyFont: PortfolioFont;
  headingFont: PortfolioFont;
  typeScale: number;
  contentWidth: number;
  sectionSpacing: number;
  projectColumns: 1 | 2 | 3 | 4 | 5;
  showProjectHover: boolean;
  projectHoverLift: boolean;
  projectHoverTint: boolean;
  projectCardShadow: boolean;
  projectCardTextOnHover: boolean;
  projectHoverInfoPosition: "media" | "text";
  showProjectReadButton: boolean;
  showProjectLinksOnHomepage: boolean;
  showProjectVideoOnHover: boolean;
  showSectionContainers: boolean;
  sectionBackgroundMode: "text" | "sections" | "everything" | "none";
  sectionContainerOpacity: number;
  projectPopupOpacity: number;
  projectPopupCoverHeight: number;
  background: string;
  backgroundImage: string;
  backgroundImagePositionX: number;
  backgroundImagePositionY: number;
  theme: "mono" | "custom";
  surface: string;
  text: string;
  muted: string;
  accent: string;
  radius: number;
  border: "solid" | "dotted" | "dashed" | "double" | "none";
  nav: "top" | "left" | "right" | "bottom";
  navHoverBackground: boolean;
  navHoverColor: string;
  navHoverTextColor: string;
  navLinkBackground: string;
  navLinkTextColor: string;
  navAlignment: "left" | "center" | "right";
  navBrandAlignment: "left" | "center" | "right";
  navFont: "body" | "serif" | "mono";
  navFontSize: number;
  navGap: number;
  navLinkPaddingX: number;
  navLinkPaddingY: number;
  navLinkRadius: number;
  flexibleLayout: boolean;
  showContactPage: boolean;
  contactPageTitle: string;
  contactPageText: string;
  contactPageHeadingAlignment: TextAlignment;
  contactPageShowEmail: boolean;
  contactPageShowPhone: boolean;
  contactPageShowLocation: boolean;
  contactPageShowSocials: boolean;
  contactPageShowForm: boolean;
  buttonBackground: string;
  buttonHoverBackground: string;
  buttonTextColor: string;
  buttonHoverTextColor: string;
  buttonBorderColor: string;
  buttonBorderWidth: number;
  buttonPaddingX: number;
  buttonPaddingY: number;
  buttonRadius: number;
  buttonBold: boolean;
};

export type Portfolio = {
  settings: Settings;
  categories: Category[];
  projects: Project[];
  projectTemplates: ProjectTemplate[];
  appearanceTemplates: AppearanceTemplate[];
  references?: Reference[];
};

export const starterSettings: Settings = {
  title: "Mira's portfolio",
  subtitle: "A collection of thoughtful things, made with care.",
  heroEyebrow: "A collection of things, made with care",
  showHeroEyebrow: true,
  heroTitle: "Mira's portfolio",
  showHeroTitle: true,
  heroDescription: "A collection of thoughtful things, made with care.",
  showHeroDescription: true,
  aboutTitle: "A little about me",
  showAboutHeading: true,
  aboutText: "I'm a curious maker who loves thoughtful details, new ideas, and making things that feel like they belong.",
  showAboutText: true,
  homepageAboutQuote: "",
  homepageAboutQuoteAttribution: "",
  showHomepageAboutQuote: true,
  aboutPageTitle: "About me",
  showAboutPageHeading: true,
  aboutPageText: "",
  aboutPageQuote: "",
  aboutPageQuoteAttribution: "",
  showAboutPageQuote: true,
  referencesPageTitle: "Recommendations",
  referencesPageDescription: "Words from people who have worked with me.",
  referencesPageLayout: "cards",
  referencesPageShowIntroduction: true,
  referencesPageShowDate: false,
  referencesPageHeadingAlignment: "left",
  showRecommendations: true,
  showAboutPageIntroduction: true,
  showHobbyGalleryOnAboutPage: true,
  showAboutImageOnAboutPage: true,
  aboutPageHeadingAlignment: "center",
  aboutPageTextAlignment: "left",
  aboutPageSectionHeadingAlignment: "left",
  aboutPageSkillsHeading: "Skills",
  aboutPageShowSkillsHeading: true,
  aboutPageSkillGrouping: "flat",
  aboutPageSkillButtonAlignment: "left",
  aboutPageSkillShowProficiency: true,
  aboutPageSkillShowRelatedWork: true,
  aboutPageSkillShowGroupDescriptions: true,
  aboutPageLanguagesHeading: "Languages",
  aboutPageShowLanguagesHeading: true,
  aboutPageLanguageShowProficiency: true,
  aboutPageHobbiesHeading: "Things I enjoy",
  aboutPageLayout: "in-containers",
  aboutPageSectionGap: 18,
  aboutPageBackground: "section",
  aboutPageContentBackground: true,
  aboutPagePortraitPlacement: "layout",
  aboutPagePortraitWidth: 34,
  aboutPagePortraitHeight: 300,
  aboutPagePortraitScale: 100,
  aboutPagePortraitShape: "original",
  aboutPageMinHeight: 0,
  aboutPageTextMaxHeight: 0,
  aboutPageExtrasColumns: true,
  aboutPageSkillsBackground: false,
  aboutPageSkillsBorder: false,
  aboutPageExtrasBackground: false,
  aboutPageExtrasBorder: false,
  aboutTextAlignment: "left",
  aboutSkillLayout: "cards",
  aboutHobbyLayout: "cards",
  homepageAboutLayout: "in-containers",
  aboutReadMoreStyle: "link",
  homepageAboutBackground: "text",
  homepageAboutSectionGap: 18,
  homepageAboutPortraitPlacement: "layout",
  homepageAboutExtrasColumns: true,
  homepageAboutReadMorePlacement: "new-row",
  homepageAboutReadMoreCustomStyle: false,
  homepageAboutReadMoreBackground: "#3f7180",
  homepageAboutReadMoreTextColor: "#f5f2eb",
  homepageAboutColumns: 2,
  homepageAboutPortraitWidth: 34,
  homepageAboutPortraitHeight: 300,
  homepageAboutPortraitScale: 100,
  homepageAboutPortraitShape: "original",
  homepageAboutMinHeight: 0,
  homepageAboutTextMaxHeight: 0,
  homepageAboutSkillsBackground: false,
  homepageAboutSkillsBorder: false,
  homepageAboutExtrasBackground: false,
  homepageAboutExtrasBorder: false,
  homepageAboutSkillDisplay: "bubbles",
  homepageAboutSkillShowProficiency: false,
  homepageAboutSkillBubbleColor: "surface",
  homepageAboutSkillGap: 7,
  homepageSkillGrouping: "flat",
  homepageAboutSkillButtonAlignment: "left",
  showLanguagesInAbout: false,
  homepageAboutLanguageLayout: "cards",
  homepageAboutShowLanguagesHeading: true,
  homepageAboutLanguageShowProficiency: true,
  showAboutImage: true,
  showAboutPageSkills: true,
  showAboutPageLanguages: true,
  aboutLanguageLayout: "cards",
  languagesHeading: "Languages",
  languages: [],
  showAbout: false,
  showSkills: false,
  skills: [],
  skillCatalog: [],
  skillSections: [],
  skillsHeading: "A few things I do",
  showSkillsHeading: true,
  showIndependentSkillsSection: false,
  independentSkillsHeading: "Skills",
  independentSkillsShowHeading: true,
  independentSkillsLayout: "cards",
  independentSkillsGrouping: "flat",
  independentSkillsButtonAlignment: "left",
  independentSkillsShowProficiency: true,
  independentSkillsShowRelatedWork: true,
  independentSkillsShowGroupDescriptions: true,
  showIndependentLanguagesSection: false,
  independentLanguagesHeading: "Languages",
  independentLanguagesShowHeading: true,
  independentLanguagesLayout: "cards",
  independentLanguagesShowProficiency: true,
  showCategoryTags: true,
  categoryTagsHeading: "Tags & skills",
  showCategoryTagsHeading: true,
  categoryTagsHeadingAlignment: "left",
  categoryPageSpacing: 43,
  featuredWorkHeading: "Featured work",
  showFeaturedWorkHeading: true,
  categoryGalleryHeading: "More from this category",
  showCategoryGalleryHeading: true,
  categoryGalleryHeadingAlignment: "left",
  categorySectionHeading: "Explore by category",
  showCategorySectionHeading: true,
  categorySectionHeadingAlignment: "left",
  categoryPageHeadingAlignment: "left",
  projectSectionHeading: "Selected work",
  showProjectSectionHeading: true,
  projectSectionHeadingAlignment: "left",
  aboutHeadingAlignment: "left",
  skillsHeadingAlignment: "left",
  experienceHeadingAlignment: "left",
  featuredWorkHeadingAlignment: "left",
  showExperience: false,
  experience: [],
  experienceHeading: "Employment history",
  showExperienceHeading: true,
  education: [],
  showEducation: false,
  educationHeading: "Education",
  showEducationHeading: true,
  educationHeadingAlignment: "left",
  educationLayout: "timeline",
  showEducationDates: true,
  showEducationOrganization: true,
  showEducationLocation: true,
  showEducationDescription: true,
  showEducationEvidence: true,
  hobbies: [],
  showHobbies: false,
  hobbiesHeading: "Outside of work",
  showHobbiesHeading: true,
  hobbiesHeadingAlignment: "left",
  hobbiesDescription: "",
  hobbiesLayout: "cards",
  showHobbyNames: true,
  showHobbyDescriptions: true,
  showHobbyImages: true,
  certifications: [],
  showCertifications: false,
  certificationsHeading: "Certifications",
  showCertificationsHeading: true,
  certificationsHeadingAlignment: "left",
  certificationsLayout: "cards",
  showCertificationDates: true,
  showCertificationIssuer: true,
  showCertificationDescription: true,
  showCertificationImages: true,
  globalHeadingAlignment: "left",
  useSectionAlignmentOverrides: false,
  density: "balanced",
  homeSectionOrder: ["about", "experience", "education", "hobbies", "certifications", "work"],
  customSections: [],
  socialLinks: [],
  showSocialLinksInAbout: true,
  showSocialLinksOnAboutPage: true,
  showSocialLinksInFooter: true,
  resumePdf: "",
  resumeFilename: "",
  resumeLabel: "Download my resume",
  showResumeInAbout: true,
  showResumeOnAboutPage: false,
  showResumeInFooter: true,
  showContactInAbout: false,
  showContactOnAboutPage: false,
  backgroundOverlay: 88,
  backgroundBlur: 0,
  cardHoverEffect: "none",
  includeExperienceEvidenceInCategoryImages: false,
  includeProjectEvidenceInCategoryImages: false,
  homepageLayout: "editorial",
  showProfilePicture: false,
  profilePicture: "",
  showHomepageBanner: false,
  homepageBanner: "",
  homepageBannerHeight: 42,
  homepageBannerPositionX: 50,
  homepageBannerPositionY: 50,
  heroSpaceAbove: 70,
  heroSpaceBelow: 75,
  heroAlignment: "left",
  showCategories: true,
  homeCategoryDisplay: "image-left",
  categorySubcategoryLayout: "buttons",
  homeCategoryBackground: true,
  homeCategoryImageHeight: 180,
  homeCategoryImageWidth: 34,
  homeCategoryGap: 14,
  showCategoryBanners: true,
  showHomeCategorySummary: true,
  showHomeCategoryTags: true,
  showProjects: true,
  showProjectBanners: true,
  homeProjectDisplay: "all-gallery",
  homeFeaturedProjectIds: [],
  featuredProjectLayout: "stacked",
  featuredProjectTextAlignment: "center",
  showProjectDates: true,
  projectDateFormat: "YYYY",
  showProjectTags: true,
  showCategoryFeaturedCover: true,
  showCategoryFeaturedDescription: true,
  showCategoryFeaturedStory: true,
  showCategoryFeaturedDates: true,
  showCategoryFeaturedTags: true,
  showCategoryCounts: true,
  showSubcategoriesInNav: false,
  navShowHome: true,
  navShowAbout: true,
  navShowCategories: true,
  showContact: false,
  contactEmail: "",
  contactCity: "",
  contactPhone: "",
  portfolioPath: "",
  showFooterBranding: true,
  showFooterCategories: false,
  showFooterQuickLinks: true,
  showFooterQuote: false,
  footerQuote: "",
  showFooterContact: true,
  footerContactText: "Get in touch",
  footerContactDetails: "",
  footerCreditText: "Made with Koto",
  footerLayout: "full-width",
  footerAlignment: "left",
  footerColumns: 3,
  footerDirection: "row",
  useCustomFooterRadius: false,
  footerRadius: 18,
  experienceLayout: "timeline",
  showExperienceDates: true,
  showExperienceOrganization: true,
  showExperienceLocation: true,
  showExperienceDescription: true,
  showExperienceEvidence: true,
  bodyFont: "sans",
  headingFont: "serif",
  typeScale: 1,
  contentWidth: 1120,
  sectionSpacing: 56,
  projectColumns: 3,
  showProjectHover: false,
  projectHoverLift: true,
  projectHoverTint: false,
  projectCardShadow: true,
  projectCardTextOnHover: false,
  projectHoverInfoPosition: "media",
  showProjectReadButton: true,
  showProjectLinksOnHomepage: false,
  showProjectVideoOnHover: false,
  showSectionContainers: true,
  sectionBackgroundMode: "sections",
  sectionContainerOpacity: 88,
  projectPopupOpacity: 96,
  projectPopupCoverHeight: 300,
  background: "#f8f6f3",
  backgroundImage: "",
  backgroundImagePositionX: 50,
  backgroundImagePositionY: 50,
  theme: "mono",
  surface: "#ffffff",
  text: "#292722",
  muted: "#817d75",
  accent: "#de775e",
  radius: 18,
  border: "solid",
  nav: "top",
  navHoverBackground: false,
  navHoverColor: "#f0ece7",
  navHoverTextColor: "#292722",
  navLinkBackground: "transparent",
  navLinkTextColor: "#817d75",
  navAlignment: "center",
  navBrandAlignment: "left",
  navFont: "body",
  navFontSize: 12,
  navGap: 23,
  navLinkPaddingX: 8,
  navLinkPaddingY: 6,
  navLinkRadius: 5,
  flexibleLayout: true,
  showContactPage: false,
  contactPageTitle: "Get in touch",
  contactPageText: "",
  contactPageHeadingAlignment: "left",
  contactPageShowEmail: true,
  contactPageShowPhone: true,
  contactPageShowLocation: true,
  contactPageShowSocials: true,
  contactPageShowForm: true,
  buttonBackground: "#3f7180",
  buttonHoverBackground: "#558795",
  buttonTextColor: "#f5f2eb",
  buttonHoverTextColor: "#ffffff",
  buttonBorderColor: "#9bb2b5",
  buttonBorderWidth: 1,
  buttonPaddingX: 16,
  buttonPaddingY: 10,
  buttonRadius: 20,
  buttonBold: false,
};

// make a unique id for saved portfolio items
export function newId(): string {
  return crypto.randomUUID();
}

// start new accounts with a clean portfolio
export function createStarterPortfolio(): Portfolio {
  return {
    settings: { ...starterSettings },
    categories: [],
    projects: [],
    projectTemplates: [],
    appearanceTemplates: [],
    references: [],
  };
}

// fill in defaults so older saved portfolios still work
export function normalizePortfolio(portfolio: Portfolio): Portfolio {
  type LegacyButtonSettings = {
    projectLinkButtonStyle?: string;
    projectLinkButtonRadius?: number;
    projectLinkButtonBackground?: string;
    projectLinkButtonText?: string;
    projectLinkButtonBorder?: string;
  };
  const storedSettings = portfolio.settings as Partial<Settings> & LegacyButtonSettings;
  const {
    projectLinkButtonStyle,
    projectLinkButtonRadius,
    projectLinkButtonBackground,
    projectLinkButtonText,
    projectLinkButtonBorder,
    ...savedSettings
  } = storedSettings;
  const settings = { ...starterSettings, ...savedSettings };
  if (storedSettings.buttonBackground === undefined && projectLinkButtonStyle === "custom") {
    settings.buttonBackground = projectLinkButtonBackground ?? starterSettings.buttonBackground;
    settings.buttonHoverBackground = projectLinkButtonBackground ?? starterSettings.buttonHoverBackground;
    settings.buttonTextColor = projectLinkButtonText ?? starterSettings.buttonTextColor;
    settings.buttonHoverTextColor = projectLinkButtonText ?? starterSettings.buttonHoverTextColor;
    settings.buttonBorderColor = projectLinkButtonBorder ?? starterSettings.buttonBorderColor;
  }
  if (storedSettings.buttonRadius === undefined && projectLinkButtonRadius !== undefined) {
    settings.buttonRadius = projectLinkButtonRadius;
  }
  settings.heroEyebrow ||= starterSettings.heroEyebrow;
  settings.heroTitle ||= settings.title;
  settings.heroDescription ||= settings.subtitle;
  settings.aboutTitle ||= starterSettings.aboutTitle;
  settings.aboutText ||= starterSettings.aboutText;
  settings.showAboutHeading ??= starterSettings.showAboutHeading;
  settings.showAboutText ??= starterSettings.showAboutText;
  settings.homepageAboutQuote ??= starterSettings.homepageAboutQuote;
  settings.homepageAboutQuoteAttribution ??= starterSettings.homepageAboutQuoteAttribution;
  settings.showHomepageAboutQuote ??= starterSettings.showHomepageAboutQuote;
  settings.aboutPageQuote ??= starterSettings.aboutPageQuote;
  settings.aboutPageQuoteAttribution ??= starterSettings.aboutPageQuoteAttribution;
  settings.showAboutPageQuote ??= starterSettings.showAboutPageQuote;
  settings.referencesPageTitle ??= starterSettings.referencesPageTitle;
  settings.referencesPageDescription ??= starterSettings.referencesPageDescription;
  settings.referencesPageLayout ??= starterSettings.referencesPageLayout;
  settings.referencesPageShowIntroduction ??= starterSettings.referencesPageShowIntroduction;
  settings.referencesPageShowDate ??= starterSettings.referencesPageShowDate;
  settings.referencesPageHeadingAlignment ??= starterSettings.referencesPageHeadingAlignment;
  settings.showRecommendations ??= starterSettings.showRecommendations;
  settings.aboutPageTitle ??= starterSettings.aboutPageTitle;
  settings.showAboutPageHeading ??= starterSettings.showAboutPageHeading;
  settings.aboutPageText ??= "";
  settings.showAboutPageIntroduction ??= starterSettings.showAboutPageIntroduction;
  settings.showHobbyGalleryOnAboutPage ??= true;
  settings.showAboutImageOnAboutPage ??= settings.showAboutImage ?? Boolean(settings.profilePicture);
  settings.aboutPageHeadingAlignment ??= starterSettings.aboutPageHeadingAlignment;
  settings.aboutPageSectionHeadingAlignment ??= starterSettings.aboutPageSectionHeadingAlignment;
  if (storedSettings.aboutPageSectionHeadingAlignment === undefined) {
    settings.aboutPageSectionHeadingAlignment = storedSettings.globalHeadingAlignment ?? starterSettings.aboutPageSectionHeadingAlignment;
  }
  if (storedSettings.showAboutImageOnAboutPage === undefined) {
    settings.showAboutImageOnAboutPage = settings.showAboutImage ?? Boolean(settings.profilePicture);
  }
  settings.aboutPageLayout ??= starterSettings.aboutPageLayout;
  settings.aboutPageTextAlignment ??= starterSettings.aboutPageTextAlignment;
  settings.aboutPageSectionGap ??= starterSettings.aboutPageSectionGap;
  settings.aboutPageBackground ??= storedSettings.aboutPageContentBackground === false ? "none" : "section";
  settings.aboutPageContentBackground ??= starterSettings.aboutPageContentBackground;
  settings.aboutPagePortraitPlacement ??= starterSettings.aboutPagePortraitPlacement;
  settings.aboutPagePortraitWidth ??= starterSettings.aboutPagePortraitWidth;
  settings.aboutPagePortraitHeight ??= starterSettings.aboutPagePortraitHeight;
  settings.aboutPagePortraitScale ??= starterSettings.aboutPagePortraitScale;
  settings.aboutPagePortraitShape ??= starterSettings.aboutPagePortraitShape;
  settings.aboutPageMinHeight ??= starterSettings.aboutPageMinHeight;
  settings.aboutPageTextMaxHeight ??= starterSettings.aboutPageTextMaxHeight;
  settings.aboutPageExtrasColumns ??= starterSettings.aboutPageExtrasColumns;
  settings.aboutPageSkillsBackground ??= starterSettings.aboutPageSkillsBackground;
  settings.aboutPageSkillsBorder ??= starterSettings.aboutPageSkillsBorder;
  settings.aboutPageExtrasBackground ??= starterSettings.aboutPageExtrasBackground;
  settings.aboutPageExtrasBorder ??= starterSettings.aboutPageExtrasBorder;
  if ((storedSettings.aboutPageLayout as string | undefined) === "side-by-side") settings.aboutPageLayout = "in-containers";
  if ((storedSettings.aboutPageLayout as string | undefined) === "stacked") settings.aboutPageLayout = "portrait-top";
  settings.aboutReadMoreStyle ??= starterSettings.aboutReadMoreStyle;
  settings.aboutTextAlignment ??= starterSettings.aboutTextAlignment;
  settings.aboutSkillLayout ??= starterSettings.aboutSkillLayout;
  settings.aboutPageSkillGrouping ??= starterSettings.aboutPageSkillGrouping;
  settings.aboutPageSkillButtonAlignment ??= starterSettings.aboutPageSkillButtonAlignment;
  settings.aboutPageShowSkillsHeading ??= starterSettings.aboutPageShowSkillsHeading;
  settings.aboutPageSkillShowProficiency ??= starterSettings.aboutPageSkillShowProficiency;
  settings.aboutPageSkillShowRelatedWork ??= starterSettings.aboutPageSkillShowRelatedWork;
  settings.aboutPageSkillShowGroupDescriptions ??= starterSettings.aboutPageSkillShowGroupDescriptions;
  settings.aboutHobbyLayout ??= starterSettings.aboutHobbyLayout;
  settings.homepageAboutLayout ??= starterSettings.homepageAboutLayout;
  if ((storedSettings.homepageAboutLayout as string | undefined) === "stacked") settings.homepageAboutLayout = "portrait-top";
  settings.homepageAboutBackground ??= starterSettings.homepageAboutBackground;
  settings.homepageAboutSectionGap ??= starterSettings.homepageAboutSectionGap;
  settings.homepageAboutPortraitPlacement ??= starterSettings.homepageAboutPortraitPlacement;
  settings.homepageAboutExtrasColumns ??= starterSettings.homepageAboutExtrasColumns;
  settings.homepageAboutReadMorePlacement ??= starterSettings.homepageAboutReadMorePlacement;
  settings.homepageAboutReadMoreCustomStyle ??= starterSettings.homepageAboutReadMoreCustomStyle;
  settings.homepageAboutReadMoreBackground ??= starterSettings.homepageAboutReadMoreBackground;
  settings.homepageAboutReadMoreTextColor ??= starterSettings.homepageAboutReadMoreTextColor;
  settings.homepageAboutColumns ??= starterSettings.homepageAboutColumns;
  settings.homepageAboutPortraitWidth ??= starterSettings.homepageAboutPortraitWidth;
  settings.homepageAboutPortraitHeight ??= starterSettings.homepageAboutPortraitHeight;
  settings.homepageAboutPortraitScale ??= starterSettings.homepageAboutPortraitScale;
  settings.homepageAboutPortraitShape ??= starterSettings.homepageAboutPortraitShape;
  settings.homepageAboutMinHeight ??= starterSettings.homepageAboutMinHeight;
  settings.homepageAboutTextMaxHeight ??= starterSettings.homepageAboutTextMaxHeight;
  settings.homepageAboutSkillsBackground ??= starterSettings.homepageAboutSkillsBackground;
  settings.homepageAboutSkillsBorder ??= starterSettings.homepageAboutSkillsBorder;
  settings.homepageAboutExtrasBackground ??= starterSettings.homepageAboutExtrasBackground;
  settings.homepageAboutExtrasBorder ??= starterSettings.homepageAboutExtrasBorder;
  settings.homepageAboutSkillDisplay ??= starterSettings.homepageAboutSkillDisplay;
  settings.homepageAboutSkillShowProficiency ??= starterSettings.homepageAboutSkillShowProficiency;
  settings.homepageAboutSkillBubbleColor ??= starterSettings.homepageAboutSkillBubbleColor;
  settings.homepageAboutSkillGap ??= starterSettings.homepageAboutSkillGap;
  settings.homepageSkillGrouping ??= starterSettings.homepageSkillGrouping;
  settings.homepageAboutSkillButtonAlignment ??= starterSettings.homepageAboutSkillButtonAlignment;
  settings.showLanguagesInAbout ??= starterSettings.showLanguagesInAbout;
  settings.homepageAboutLanguageLayout ??= starterSettings.homepageAboutLanguageLayout;
  settings.homepageAboutShowLanguagesHeading ??= starterSettings.homepageAboutShowLanguagesHeading;
  settings.homepageAboutLanguageShowProficiency ??= starterSettings.homepageAboutLanguageShowProficiency;
  settings.showAboutImage ??= storedSettings.showProfilePicture ?? Boolean(settings.profilePicture);
  settings.showAboutPageSkills ??= true;
  settings.showAboutPageLanguages ??= true;
  settings.aboutLanguageLayout ??= starterSettings.aboutLanguageLayout;
  settings.aboutPageLanguageShowProficiency ??= starterSettings.aboutPageLanguageShowProficiency;
  settings.languagesHeading ??= starterSettings.languagesHeading;
  settings.aboutPageLanguagesHeading ??= settings.languagesHeading || starterSettings.aboutPageLanguagesHeading;
  settings.aboutPageShowLanguagesHeading ??= starterSettings.aboutPageShowLanguagesHeading;
  if (storedSettings.aboutPageLanguagesHeading === undefined) {
    settings.aboutPageLanguagesHeading = settings.languagesHeading || starterSettings.aboutPageLanguagesHeading;
  }
  settings.languages ??= [];
  settings.languages = settings.languages.map((language) => {
    const proficiencyOptions: LanguageProficiency[] = ["A1", "A2", "B1", "B2", "C1", "C2", "fluent", "native", "native-rusty"];
    return {
      ...language,
      proficiency: proficiencyOptions.includes(language.proficiency) ? language.proficiency : "B1",
    };
  });
  settings.skills ??= [...starterSettings.skills];
  settings.skillSections ??= [];
  settings.skillSections = settings.skillSections.map((section) => ({
    ...section,
    description: section.description ?? "",
    showOnHomepage: section.showOnHomepage ?? true,
    showOnAboutPage: section.showOnAboutPage ?? true,
  }));
  settings.skillCatalog ??= [];
  const knownSkills = new Set(settings.skillCatalog.map((skill) => skill.name.trim().toLowerCase()));
  settings.skills.forEach((name, index) => {
    const normalizedName = name.trim();
    if (!normalizedName || knownSkills.has(normalizedName.toLowerCase())) return;
    settings.skillCatalog.push({
      id: `legacy-skill-${index}`,
      name: normalizedName,
      proficiency: 3,
      sectionId: "",
    });
    knownSkills.add(normalizedName.toLowerCase());
  });
  settings.skillCatalog = settings.skillCatalog.map((skill) => ({
    ...skill,
    proficiency: Math.min(5, Math.max(1, Number(skill.proficiency) || 3)),
    sectionId: skill.sectionId ?? "",
  }));
  settings.skills = settings.skillCatalog.map((skill) => skill.name);
  settings.skillsHeading ??= starterSettings.skillsHeading;
  settings.aboutPageSkillsHeading ??= settings.skillsHeading || starterSettings.aboutPageSkillsHeading;
  if (storedSettings.aboutPageSkillsHeading === undefined) {
    settings.aboutPageSkillsHeading = settings.skillsHeading || starterSettings.aboutPageSkillsHeading;
  }
  settings.showSkillsHeading ??= true;
  settings.showIndependentSkillsSection ??= starterSettings.showIndependentSkillsSection;
  settings.independentSkillsHeading ??= starterSettings.independentSkillsHeading;
  settings.independentSkillsShowHeading ??= starterSettings.independentSkillsShowHeading;
  settings.independentSkillsLayout ??= starterSettings.independentSkillsLayout;
  settings.independentSkillsGrouping ??= starterSettings.independentSkillsGrouping;
  settings.independentSkillsButtonAlignment ??= starterSettings.independentSkillsButtonAlignment;
  settings.independentSkillsShowProficiency ??= starterSettings.independentSkillsShowProficiency;
  settings.independentSkillsShowRelatedWork ??= starterSettings.independentSkillsShowRelatedWork;
  settings.independentSkillsShowGroupDescriptions ??= starterSettings.independentSkillsShowGroupDescriptions;
  settings.showIndependentLanguagesSection ??= starterSettings.showIndependentLanguagesSection;
  settings.independentLanguagesHeading ??= starterSettings.independentLanguagesHeading;
  settings.independentLanguagesShowHeading ??= starterSettings.independentLanguagesShowHeading;
  settings.independentLanguagesLayout ??= starterSettings.independentLanguagesLayout;
  settings.independentLanguagesShowProficiency ??= starterSettings.independentLanguagesShowProficiency;
  settings.showCategoryTags ??= true;
  settings.categoryTagsHeading ??= starterSettings.categoryTagsHeading;
  settings.showCategoryTagsHeading ??= true;
  settings.categoryTagsHeadingAlignment ??= starterSettings.categoryTagsHeadingAlignment;
  settings.categoryPageSpacing ??= starterSettings.categoryPageSpacing;
  settings.featuredWorkHeading ??= starterSettings.featuredWorkHeading;
  settings.showFeaturedWorkHeading ??= true;
  settings.categoryGalleryHeading ??= starterSettings.categoryGalleryHeading;
  settings.showCategoryGalleryHeading ??= true;
  settings.categoryGalleryHeadingAlignment ??= starterSettings.categoryGalleryHeadingAlignment;
  settings.categorySectionHeading ??= starterSettings.categorySectionHeading;
  settings.showCategorySectionHeading ??= true;
  settings.categorySectionHeadingAlignment ??= starterSettings.categorySectionHeadingAlignment;
  settings.categoryPageHeadingAlignment ??= starterSettings.categoryPageHeadingAlignment;
  settings.projectSectionHeading ??= starterSettings.projectSectionHeading;
  settings.showProjectSectionHeading ??= true;
  settings.projectSectionHeadingAlignment ??= starterSettings.projectSectionHeadingAlignment;
  settings.aboutHeadingAlignment ??= starterSettings.aboutHeadingAlignment;
  settings.skillsHeadingAlignment ??= starterSettings.skillsHeadingAlignment;
  settings.experienceHeadingAlignment ??= starterSettings.experienceHeadingAlignment;
  settings.featuredWorkHeadingAlignment ??= starterSettings.featuredWorkHeadingAlignment;
  settings.experienceHeading ??= starterSettings.experienceHeading;
  settings.showExperienceHeading ??= true;
  settings.showHeroEyebrow ??= true;
  settings.showHeroTitle ??= true;
  settings.showHeroDescription ??= true;
  settings.showAboutHeading ??= true;
  settings.showSkills ??= settings.skills.length > 0;
  settings.showAbout ??= true;
  settings.showExperience = storedSettings.showExperience ?? settings.experience.length > 0;
  settings.experience = (settings.experience ?? []).map((item) => ({
    ...item,
    categoryIds: item.categoryIds ?? [],
    skillIds: item.skillIds ?? [],
    evidenceImages: item.evidenceImages ?? [],
  }));
  settings.education ??= [];
  settings.education = settings.education.map((item) => ({
    ...item,
    evidenceImages: item.evidenceImages ?? [],
    skillIds: item.skillIds ?? [],
  }));
  settings.showEducation ??= settings.education.length > 0;
  settings.educationHeading ??= starterSettings.educationHeading;
  settings.showEducationHeading ??= true;
  settings.educationHeadingAlignment ??= starterSettings.educationHeadingAlignment;
  settings.educationLayout ??= starterSettings.educationLayout;
  settings.showEducationDates ??= true;
  settings.showEducationOrganization ??= true;
  settings.showEducationLocation ??= true;
  settings.showEducationDescription ??= true;
  settings.showEducationEvidence ??= true;
  settings.hobbies ??= [];
  settings.showHobbies ??= settings.hobbies.length > 0;
  settings.hobbiesHeading ??= starterSettings.hobbiesHeading;
  settings.aboutPageHobbiesHeading ??= settings.hobbiesHeading || starterSettings.aboutPageHobbiesHeading;
  if (storedSettings.aboutPageHobbiesHeading === undefined) {
    settings.aboutPageHobbiesHeading = settings.hobbiesHeading || starterSettings.aboutPageHobbiesHeading;
  }
  settings.showHobbiesHeading ??= true;
  settings.hobbiesHeadingAlignment ??= starterSettings.hobbiesHeadingAlignment;
  settings.hobbiesDescription ??= "";
  settings.hobbiesLayout ??= starterSettings.hobbiesLayout;
  const hobbyLayouts: Settings["hobbiesLayout"][] = ["cards", "gallery", "compact", "alternating", "masonry"];
  if (!hobbyLayouts.includes(settings.hobbiesLayout)) settings.hobbiesLayout = starterSettings.hobbiesLayout;
  settings.showHobbyNames ??= true;
  settings.showHobbyDescriptions ??= true;
  settings.showHobbyImages ??= true;
  settings.certifications ??= [];
  settings.certifications = settings.certifications.map((item) => ({
    ...item,
    categoryIds: item.categoryIds ?? [],
    skillIds: item.skillIds ?? [],
    evidenceImages: item.evidenceImages ?? [],
    evidenceUrl: item.evidenceUrl ?? "",
  }));
  settings.showCertifications ??= settings.certifications.length > 0;
  settings.certificationsHeading ??= starterSettings.certificationsHeading;
  settings.showCertificationsHeading ??= true;
  settings.certificationsHeadingAlignment ??= starterSettings.certificationsHeadingAlignment;
  settings.certificationsLayout ??= starterSettings.certificationsLayout;
  if (!["timeline", "cards", "compact"].includes(settings.certificationsLayout)) {
    settings.certificationsLayout = starterSettings.certificationsLayout;
  }
  settings.showCertificationIssuer ??= true;
  settings.showCertificationDates ??= true;
  settings.showCertificationDescription ??= true;
  settings.showCertificationImages ??= true;
  settings.globalHeadingAlignment ??= starterSettings.globalHeadingAlignment;
  settings.useSectionAlignmentOverrides ??= false;
  settings.density ??= starterSettings.density;
  settings.homeSectionOrder ??= [...starterSettings.homeSectionOrder];
  settings.customSections ??= [];
  settings.socialLinks ??= [];
  settings.socialLinks = settings.socialLinks.map((link) => ({
    ...link,
    label: link.label || link.platform || "Social link",
  }));
  settings.categorySubcategoryLayout ??= starterSettings.categorySubcategoryLayout;
  settings.showSocialLinksInAbout ??= true;
  settings.showSocialLinksOnAboutPage ??= true;
  settings.showSocialLinksInFooter ??= true;
  settings.resumePdf ??= "";
  settings.resumeFilename ??= "";
  settings.resumeLabel ??= starterSettings.resumeLabel;
  settings.showResumeInAbout ??= true;
  settings.showResumeOnAboutPage ??= starterSettings.showResumeOnAboutPage;
  settings.showResumeInFooter ??= true;
  settings.showContactInAbout ??= false;
  settings.showContactOnAboutPage ??= false;
  settings.backgroundOverlay ??= 88;
  settings.backgroundBlur ??= 0;
  settings.cardHoverEffect ??= starterSettings.cardHoverEffect;
  if ((storedSettings.cardHoverEffect as string | undefined) === "lift") settings.cardHoverEffect = "none";
  settings.hobbies = settings.hobbies.map((item) => {
    const { skillIds: _legacySkillIds, ...hobby } = item as Hobby & { skillIds?: string[] };
    const images = item.images ?? [];
    return {
      ...hobby,
      images,
      bannerImageIndex: Number.isInteger(item.bannerImageIndex)
        && (item.bannerImageIndex ?? -1) >= 0
        && (item.bannerImageIndex ?? -1) < images.length
        ? item.bannerImageIndex
        : undefined,
      videos: item.videos ?? [],
      description: item.description ?? "",
    };
  });
  settings.includeExperienceEvidenceInCategoryImages ??= false;
  settings.includeProjectEvidenceInCategoryImages ??= false;
  settings.homepageLayout ??= "editorial";
  settings.showProfilePicture = storedSettings.showProfilePicture ?? Boolean(settings.profilePicture);
  settings.profilePicture ??= "";
  settings.showHomepageBanner ??= Boolean(settings.homepageBanner);
  settings.homepageBanner ??= "";
  settings.homepageBannerHeight ??= 42;
  settings.homepageBannerPositionX ??= 50;
  settings.homepageBannerPositionY ??= 50;
  settings.heroSpaceAbove ??= 70;
  settings.heroSpaceBelow ??= 75;
  settings.heroAlignment ??= "left";
  settings.showCategories ??= true;
  const savedCategoryDisplay = storedSettings.homeCategoryDisplay as string | undefined;
  settings.homeCategoryDisplay = savedCategoryDisplay === "image-right" ? "image-right" : "image-left";
  if (!["buttons", "cards", "list"].includes(settings.categorySubcategoryLayout)) {
    settings.categorySubcategoryLayout = starterSettings.categorySubcategoryLayout;
  }
  settings.homeCategoryBackground ??= true;
  settings.homeCategoryImageHeight ??= starterSettings.homeCategoryImageHeight;
  settings.homeCategoryImageWidth ??= starterSettings.homeCategoryImageWidth;
  settings.homeCategoryGap ??= starterSettings.homeCategoryGap;
  settings.showCategoryBanners ??= true;
  settings.showHomeCategorySummary ??= true;
  settings.showHomeCategoryTags ??= true;
  settings.showProjects ??= true;
  settings.showProjectBanners ??= true;
  settings.homeProjectDisplay ??= "all-gallery";
  settings.homeFeaturedProjectIds ??= [];
  settings.featuredProjectLayout ??= starterSettings.featuredProjectLayout;
  settings.featuredProjectTextAlignment ??= starterSettings.featuredProjectTextAlignment;
  settings.showProjectDates ??= true;
  settings.projectDateFormat ??= "YYYY";
  settings.showProjectTags ??= true;
  settings.showCategoryFeaturedCover ??= true;
  settings.showCategoryFeaturedDescription ??= true;
  settings.showCategoryFeaturedStory ??= true;
  settings.showCategoryFeaturedDates ??= true;
  settings.showCategoryFeaturedTags ??= true;
  settings.showCategoryCounts ??= true;
  settings.showSubcategoriesInNav ??= false;
  settings.showContact ??= false;
  settings.navShowHome ??= starterSettings.navShowHome;
  settings.navShowAbout ??= starterSettings.navShowAbout;
  settings.navShowCategories ??= starterSettings.navShowCategories;
  settings.contactEmail ??= "";
  settings.contactCity ??= "";
  settings.contactPhone ??= "";
  settings.portfolioPath ??= "";
  settings.showFooterBranding ??= true;
  settings.showFooterCategories ??= false;
  settings.showFooterQuickLinks ??= true;
  settings.showFooterQuote ??= false;
  settings.footerQuote ??= "";
  settings.showFooterContact ??= settings.showContact;
  settings.footerContactText ??= "Get in touch";
  settings.footerContactDetails ??= "";
  settings.footerCreditText ??= "Made with Koto";
  settings.footerLayout ??= "full-width";
  settings.footerAlignment ??= starterSettings.footerAlignment;
  settings.footerColumns ??= 3;
  settings.footerDirection ??= "row";
  settings.useCustomFooterRadius ??= false;
  settings.footerRadius ??= settings.radius;
  settings.experienceLayout ??= "timeline";
  settings.showExperienceDates ??= true;
  settings.showExperienceOrganization ??= true;
  settings.showExperienceLocation ??= true;
  settings.showExperienceDescription ??= true;
  settings.showExperienceEvidence ??= true;
  settings.bodyFont ??= "sans";
  settings.headingFont ??= "serif";
  settings.typeScale ??= 1;
  settings.sectionSpacing ??= 56;
  settings.projectColumns ??= 3;
  settings.showProjectHover ??= false;
  settings.projectHoverTint ??= false;
  settings.projectCardShadow ??= true;
  settings.projectCardTextOnHover ??= false;
  settings.projectHoverInfoPosition ??= "media";
  settings.showProjectReadButton ??= true;
  settings.buttonBackground = /^#[\da-f]{6}$/i.test(settings.buttonBackground) ? settings.buttonBackground : starterSettings.buttonBackground;
  settings.buttonHoverBackground = /^#[\da-f]{6}$/i.test(settings.buttonHoverBackground) ? settings.buttonHoverBackground : starterSettings.buttonHoverBackground;
  settings.buttonTextColor = /^#[\da-f]{6}$/i.test(settings.buttonTextColor) ? settings.buttonTextColor : starterSettings.buttonTextColor;
  settings.buttonHoverTextColor = /^#[\da-f]{6}$/i.test(settings.buttonHoverTextColor) ? settings.buttonHoverTextColor : starterSettings.buttonHoverTextColor;
  settings.buttonBorderColor = /^#[\da-f]{6}$/i.test(settings.buttonBorderColor) ? settings.buttonBorderColor : starterSettings.buttonBorderColor;
  settings.buttonBorderWidth = Math.min(5, Math.max(0, settings.buttonBorderWidth ?? starterSettings.buttonBorderWidth));
  settings.buttonPaddingX = Math.min(40, Math.max(0, settings.buttonPaddingX ?? starterSettings.buttonPaddingX));
  settings.buttonPaddingY = Math.min(24, Math.max(0, settings.buttonPaddingY ?? starterSettings.buttonPaddingY));
  settings.buttonRadius = Math.min(40, Math.max(0, settings.buttonRadius ?? starterSettings.buttonRadius));
  settings.buttonBold ??= false;
  settings.showProjectLinksOnHomepage ??= false;
  settings.showProjectVideoOnHover ??= false;
  settings.sectionBackgroundMode = storedSettings.sectionBackgroundMode
    ?? (storedSettings.showSectionContainers === false ? "none" : "sections");
  settings.showSectionContainers = settings.sectionBackgroundMode !== "none";
  settings.sectionContainerOpacity ??= 88;
  settings.projectPopupOpacity ??= 96;
  settings.projectPopupCoverHeight = Math.min(300, Math.max(50, settings.projectPopupCoverHeight ?? 300));
  settings.navHoverBackground ??= false;
  settings.navHoverColor ??= "#f0ece7";
  settings.navHoverTextColor ??= starterSettings.navHoverTextColor;
  settings.navLinkBackground ??= starterSettings.navLinkBackground;
  settings.navLinkTextColor ??= starterSettings.navLinkTextColor;
  for (const field of ["navHoverColor", "navHoverTextColor", "navLinkTextColor"] as const) {
    if (!/^#[\da-f]{6}$/i.test(settings[field])) settings[field] = starterSettings[field];
  }
  if (settings.navLinkBackground !== "transparent" && !/^#[\da-f]{6}$/i.test(settings.navLinkBackground)) {
    settings.navLinkBackground = starterSettings.navLinkBackground;
  }
  settings.navAlignment ??= starterSettings.navAlignment;
  settings.navBrandAlignment ??= starterSettings.navBrandAlignment;
  if (!["left", "center", "right"].includes(settings.navBrandAlignment)) {
    settings.navBrandAlignment = starterSettings.navBrandAlignment;
  }
  settings.navFont ??= starterSettings.navFont;
  settings.contentWidth = Math.min(1600, Math.max(760, settings.contentWidth ?? starterSettings.contentWidth));
  settings.navFontSize = Math.min(24, Math.max(8, settings.navFontSize ?? starterSettings.navFontSize));
  settings.navGap = Math.min(60, Math.max(0, settings.navGap ?? starterSettings.navGap));
  settings.navLinkPaddingX = Math.min(30, Math.max(0, settings.navLinkPaddingX ?? starterSettings.navLinkPaddingX));
  settings.navLinkPaddingY = Math.min(20, Math.max(0, settings.navLinkPaddingY ?? starterSettings.navLinkPaddingY));
  settings.navLinkRadius = Math.min(30, Math.max(0, settings.navLinkRadius ?? starterSettings.navLinkRadius));
  settings.flexibleLayout ??= starterSettings.flexibleLayout;
  settings.showContactPage ??= starterSettings.showContactPage;
  settings.contactPageTitle ??= starterSettings.contactPageTitle;
  settings.contactPageText ??= starterSettings.contactPageText;
  settings.contactPageHeadingAlignment ??= starterSettings.contactPageHeadingAlignment;
  settings.contactPageShowEmail ??= starterSettings.contactPageShowEmail;
  settings.contactPageShowPhone ??= starterSettings.contactPageShowPhone;
  settings.contactPageShowLocation ??= starterSettings.contactPageShowLocation;
  settings.contactPageShowSocials ??= starterSettings.contactPageShowSocials;
  settings.contactPageShowForm ??= starterSettings.contactPageShowForm;
  settings.backgroundImagePositionX ??= 50;
  settings.backgroundImagePositionY ??= 50;
  return {
    ...portfolio,
    settings,
    projectTemplates: portfolio.projectTemplates ?? [],
    appearanceTemplates: portfolio.appearanceTemplates ?? [],
    references: portfolio.references ?? [],
    categories: portfolio.categories.map((category) => ({
      ...category,
      summary: category.summary ?? "",
      description: category.description ?? "",
      visible: category.visible ?? true,
      featuredProjectIds: category.featuredProjectIds ?? [],
      skillIds: category.skillIds ?? [],
      banner: category.banner ?? "",
      bannerPositionX: category.bannerPositionX ?? 50,
      bannerPositionY: category.bannerPositionY ?? 50,
      media: category.media ?? [],
      photoGalleryLayout: category.photoGalleryLayout ?? "grid",
    })),
    projects: portfolio.projects.map((project) => ({
      ...project,
      popupCoverHeight: project.popupCoverHeight === undefined
        ? undefined
        : Math.min(300, Math.max(50, project.popupCoverHeight)),
      popupLinkButtonPosition: project.popupLinkButtonPosition === "top" ? "top" : "story",
      startDate: project.startDate ?? "",
      endDate: project.endDate ?? "",
      skillIds: project.skillIds ?? [],
      coverPositionX: project.coverPositionX ?? 50,
      coverPositionY: project.coverPositionY ?? 50,
      proof: project.proof.map((block) => {
        const type = (block as { type: string }).type;
        return {
          ...block,
          type: type === "video" ? "youtube" : type as ProofBlock["type"],
          imageFit: block.imageFit ?? "contain",
          imageHeight: block.imageHeight ?? 320,
          imagePositionX: block.imagePositionX ?? 50,
          imagePositionY: block.imagePositionY ?? 50,
        };
      }),
    })),
  };
}
