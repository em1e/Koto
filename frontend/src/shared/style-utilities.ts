import type { Settings } from "../domain/portfolio";

export const formPlaceholderClasses = "[&_input::placeholder]:[color:#b0aaa3] [&_textarea::placeholder]:[color:#b0aaa3]";

const coverTones = [
  [
    "[background-color:#ead9cd]",
    "[background-image:radial-gradient(ellipse_at_30%_45%,_#e8cbb5_0_19%,_transparent_20%),_radial-gradient(ellipse_at_68%_63%,_#b26e50_0_18%,_transparent_19%),_linear-gradient(140deg,_#f1e7de,_#dcbca5)]",
  ].join(" "),
  [
    "[background-color:#dce5d8]",
    "[background-image:radial-gradient(ellipse_at_55%_40%,_#a9bd9d_0_18%,_transparent_19%),_radial-gradient(ellipse_at_32%_74%,_#7a9a75_0_13%,_transparent_14%),_linear-gradient(145deg,_#e6eddf,_#bdcbb7)]",
  ].join(" "),
  [
    "[background-color:#d9e1e5]",
    "[background-image:radial-gradient(circle_at_72%_42%,_#f1d8b8_0_12%,_transparent_13%),_radial-gradient(ellipse_at_40%_67%,_#8da1aa_0_17%,_transparent_18%),_linear-gradient(140deg,_#e5e5e0,_#becdd0)]",
  ].join(" "),
  [
    "[background-color:#e6dce5]",
    "[background-image:radial-gradient(ellipse_at_32%_38%,_#d2a7bc_0_15%,_transparent_16%),_radial-gradient(ellipse_at_68%_68%,_#90728b_0_15%,_transparent_16%),_linear-gradient(140deg,_#f0e5e9,_#d0c0d1)]",
  ].join(" "),
] as const;

const layoutPreviewVariants: Record<string, string> = {
  centered: [
    "[&.layout-preview]:[align-items:center]",
    "[&.layout-preview_i:nth-child(2)]:[width:52%]",
  ].join(" "),
  split: [
    "[&.layout-preview]:[align-items:flex-end]",
    "[&.layout-preview_i:nth-child(2)]:[width:58%]",
  ].join(" "),
  minimal: [
    "[&.layout-preview]:[gap:3px]",
    "[&.layout-preview_i:nth-child(2)]:[width:48%]",
    "[&.layout-preview_i:nth-child(2)]:[height:5px]",
    "[&.layout-preview_i:last-child]:[width:31%]",
  ].join(" "),
};

const navigationVariants: Record<Settings["nav"], string> = {
  top: "nav-top",
  left: "nav-left",
  right: "nav-right",
  bottom: "nav-bottom",
};

const homepageLayoutVariants: Record<Settings["homepageLayout"], string> = {
  editorial: "home-layout-editorial",
  centered: "home-layout-centered",
  split: "home-layout-split",
  minimal: "home-layout-minimal",
};

const heroAlignmentClassNames: Record<Settings["heroAlignment"], string> = {
  left: "hero-align-left",
  center: "hero-align-center",
  right: "hero-align-right",
};

const experienceLayoutVariants: Record<Settings["experienceLayout"], string> = {
  timeline: "experience-layout-timeline",
  cards: "experience-layout-cards",
  compact: "experience-layout-compact",
};

const footerLayoutVariants: Record<Settings["footerLayout"], string> = {
  "full-width": "footer-layout-full-width",
  floating: "footer-layout-floating",
  rounded: "footer-layout-rounded",
};

const navigationLayoutVariants: Record<Settings["nav"], string> = {
  top: "",
  left: [
    "grid [grid-template-columns:220px_minmax(0,1fr)] [align-items:start]",
    "max-[780px]:[grid-template-columns:170px_minmax(0,1fr)]",
    "max-[560px]:[display:block]",
  ].join(" "),
  right: [
    "grid [grid-template-columns:minmax(0,1fr)_220px] [align-items:start]",
    "max-[780px]:[grid-template-columns:minmax(0,1fr)_170px]",
    "max-[560px]:[display:block]",
  ].join(" "),
  bottom: "",
};

const footerColumnVariants: Record<Settings["footerColumns"], string> = {
  1: "[&.footer-content-inner]:[grid-template-columns:1fr]",
  2: [
    "[&.footer-content-inner]:[grid-template-columns:repeat(2,minmax(0,1fr))]",
    "max-[460px]:[&.footer-content-inner]:[grid-template-columns:1fr]",
  ].join(" "),
  3: [
    "[&.footer-content-inner]:[grid-template-columns:repeat(3,minmax(0,1fr))]",
    "max-[760px]:[&.footer-content-inner]:[grid-template-columns:repeat(2,minmax(0,1fr))]",
    "max-[460px]:[&.footer-content-inner]:[grid-template-columns:1fr]",
  ].join(" "),
  4: [
    "[&.footer-content-inner]:[grid-template-columns:repeat(4,minmax(0,1fr))]",
    "max-[760px]:[&.footer-content-inner]:[grid-template-columns:repeat(2,minmax(0,1fr))]",
    "max-[460px]:[&.footer-content-inner]:[grid-template-columns:1fr]",
  ].join(" "),
};

export function coverToneClasses(index: number): string {
  return coverTones[index % coverTones.length]!;
}

export function layoutPreviewClasses(layout: string): string {
  return layoutPreviewVariants[layout] ?? "";
}

export function navigationLayoutClasses(nav: Settings["nav"]): string {
  return navigationLayoutVariants[nav];
}

export function navigationVariantClass(nav: Settings["nav"]): string {
  return navigationVariants[nav];
}

export function homepageLayoutClass(layout: Settings["homepageLayout"]): string {
  return homepageLayoutVariants[layout];
}

export function heroAlignmentClass(alignment: Settings["heroAlignment"]): string {
  return heroAlignmentClassNames[alignment];
}

export function experienceLayoutClass(layout: Settings["experienceLayout"]): string {
  return experienceLayoutVariants[layout];
}

export function footerLayoutClass(layout: Settings["footerLayout"]): string {
  return footerLayoutVariants[layout];
}

export function footerColumnClasses(columns: Settings["footerColumns"]): string {
  return footerColumnVariants[columns];
}

export function headingAlignmentClass(alignment: Settings["footerAlignment"]): string {
  return `heading-alignment-${alignment}`;
}

export function sectionHeadingAlignment(settings: Settings, override: Settings["globalHeadingAlignment"]): Settings["globalHeadingAlignment"] {
  return settings.useSectionAlignmentOverrides ? override : settings.globalHeadingAlignment;
}

export function footerAlignmentClass(alignment: Settings["footerAlignment"]): string {
  return `footer-alignment-${alignment}`;
}

export function cardHoverEffectClass(effect: Settings["cardHoverEffect"]): string {
  return `card-hover-${effect}`;
}
