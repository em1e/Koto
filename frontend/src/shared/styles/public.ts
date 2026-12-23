
const sectionPanelFrameClasses = [
  "[border:1px_var(--line-style,_solid)_color-mix(in_srgb,_var(--ink)_11%,_transparent)]",
  "[border-radius:var(--radius)]",
  "[background:color-mix(in_srgb,_var(--surface)_var(--section-container-opacity,_88%),_transparent)]",
].join(" ");

const sectionPanelResetClasses = [
  "[.sections-no-containers_&]:[border-color:transparent]",
  "[.sections-no-containers_&]:[border-radius:0]",
  "[.sections-no-containers_&]:[background:transparent]",
  "[.sections-no-containers_&]:[padding:0]",
].join(" ");

const sectionPanelPaddingClasses = "[padding:clamp(18px,_3vw,_34px)]";

export const categoryBannerClasses = [
  "category-banner [width:var(--page-viewport-width,_100vw)] [height:clamp(180px,_32vw,_380px)]",
  "[position:relative] [left:50%] [margin:0_0_26px] [border-radius:0]",
  "[background-position:center] [background-size:cover] [transform:translateX(-50%)]",
  "max-[560px]:[min-height:190px] [.nav-left_&]:[width:calc(100%_+_clamp(44px,_12vw,_160px))]",
  "[.nav-left_&]:[left:auto] [.nav-left_&]:[margin-left:clamp(-80px,_-6vw,_-22px)]",
  "[.nav-left_&]:[transform:none] [.nav-right_&]:[width:calc(100%_+_clamp(44px,_12vw,_160px))]",
  "[.nav-right_&]:[left:auto] [.nav-right_&]:[margin-left:clamp(-80px,_-6vw,_-22px)]",
  "[.nav-right_&]:[transform:none]",
].join(" ");

export const categoryTagPanelClasses = [
  "section-content-panel category-public-tags",
  sectionPanelFrameClasses,
  sectionPanelResetClasses,
  "[display:flex] [flex-wrap:wrap] [align-items:center] [gap:7px] [margin-top:18px]",
  "[padding:clamp(14px,_2vw,_24px)]",
].join(" ");

export const categoryMediaPanelClasses = [
  "section-content-panel category-media",
  sectionPanelFrameClasses,
  sectionPanelPaddingClasses,
  sectionPanelResetClasses,
  "[columns:3] [column-gap:12px] [margin-top:18px]",
  "[&_.category-media-item]:[break-inside:avoid] [&_.category-media-item]:[margin-bottom:12px]",
  "[&_.category-media-item_img]:[width:100%] [&_.category-media-item_img]:[height:auto] [&_.category-media-item_img]:[display:block] [&_.category-media-item_img]:[border-radius:var(--radius)]",
  "[&_.category-media-item_iframe]:[width:100%] [&_.category-media-item_iframe]:[display:block] [&_.category-media-item_iframe]:[aspect-ratio:16_/_9] [&_.category-media-item_iframe]:[border:0] [&_.category-media-item_iframe]:[border-radius:var(--radius)]",
  "max-[780px]:[columns:2] max-[520px]:[columns:1]",
].join(" ");

export const subcategoryNavigationPanelClasses = [
  "section-content-panel subcategory-nav",
  sectionPanelFrameClasses,
  sectionPanelPaddingClasses,
  sectionPanelResetClasses,
  "[&_a]:[position:relative] [display:flex] [flex-wrap:wrap] [gap:8px] [margin-top:18px]",
  "[&_a]:[padding:8px_11px]",
  "[&_a]:[border:1px_solid_color-mix(in_srgb,_var(--ink)_12%,_transparent)]",
  "[&_a]:[border-radius:5px] [&_a]:[color:var(--muted)] [&_a]:[font-size:9px]",
  "[&_a]:[text-decoration:none] [&_a:hover]:[border-color:var(--accent)]",
  "[&_a:hover]:[color:var(--ink)] [&_a_span]:[margin-left:5px] [&_a_span]:[color:var(--accent)]",
  "max-[560px]:[gap:6px]",
].join(" ");

const sectionHeadingBaseClasses = [
  "[.live-preview-frame_&_h2]:[font-size:16px] [display:flex]",
  "[align-items:end] [justify-content:space-between] [gap:15px] [margin-bottom:21px]",
  "[&_h2]:[margin:8px_0_0] [&_h2]:[font-family:var(--serif)] [&_h2]:[font-size:31px]",
  "[&_h2]:[font-weight:500] [&_h2]:[letter-spacing:-.7px] max-[560px]:[&_h2]:[font-size:26px]",
  "[.preview-fullwidth_.live-preview-frame_&_h2]:[font-size:calc(31px_*_var(--type-scale,_1))]",
  "[.public-site_&_h2]:[font-size:calc(31px_*_var(--type-scale,_1))]",
].join(" ");

export const publicSectionHeadingClasses = [
  "public-section-heading",
  sectionHeadingBaseClasses,
].join(" ");

export const publicGalleryClasses = [
  "[.live-preview-frame_&]:[gap:6px] [display:grid]",
  "[grid-template-columns:repeat(var(--project-columns,_3),_minmax(0,_1fr))] [gap:17px]",
  "max-[780px]:[grid-template-columns:repeat(min(2,_var(--project-columns,_3)),_minmax(0,_1fr))]",
  "max-[560px]:[grid-template-columns:1fr] max-[560px]:[gap:12px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[gap:17px]",
].join(" ");

export const publicEmptyClasses = [
  "public-empty compact-empty [min-height:210px] [display:flex] [flex-direction:column]",
  "[align-items:center] [justify-content:center] [text-align:center]",
  "[&_>_span]:[color:var(--accent)] [&_>_span]:[font-size:25px] [&_h3]:[margin:10px_0_6px]",
  "[&_h3]:[font-family:var(--serif)] [&_h3]:[font-size:20px] [&_h3]:[font-weight:500]",
  "[&_p]:[color:var(--muted)] [&_p]:[font-size:10px] [min-height:145px] [&_h3]:[font-size:17px]",
].join(" ");

export const publicSiteClasses = [
  "[.live-preview-frame_&]:[width:100%] [.live-preview-frame_&]:[min-width:0] [position:relative] [isolation:isolate]",
  "[max-width:100vw] [overflow-x:clip]",
  "[min-height:100vh] [color:var(--ink)]",
  "[background-color:var(--page-bg)]",
  "[&::before]:[content:''] [&::before]:[position:fixed] [&::before]:[inset:0] [&::before]:[z-index:-1] [&::before]:[pointer-events:none]",
  "[&::before]:[background-image:linear-gradient(180deg,_color-mix(in_srgb,_var(--page-bg)_var(--background-overlay,_88%),_transparent),_color-mix(in_srgb,_var(--page-bg)_var(--background-overlay,_88%),_transparent)),_var(--page-image)]",
  "[&::before]:[background-position:center,_var(--page-image-position,_center)] [&::before]:[background-size:cover]",
  "[&::before]:[filter:blur(var(--background-blur,_0px))] [&::before]:[transform:scale(1.04)]",
  "[.card-hover-zoom_.public-gallery-cover_img]:[transition:transform_.3s_ease]",
  "[.card-hover-zoom_.public-gallery-card:hover_.public-gallery-cover_img]:[transform:scale(1.06)]",
  "[.card-hover-glow_.public-gallery-card:hover]:[box-shadow:0_0_0_2px_var(--accent)]",
  "[background-attachment:fixed] [font-family:var(--font-body,_'DM_Sans',_sans-serif)]",
  "[font-size:calc(12px_*_var(--type-scale,_1))]",
].join(" ");

export const publicMainClasses = [
  "public-main category-public-main [.live-preview-frame_&]:[width:100%]",
  "[.live-preview-frame_&]:[padding:0_12px] [width:min(var(--content-width,_1120px),_100%)] [margin:0_auto]",
  "[padding:0_clamp(22px,_6vw,_80px)] [.nav-left_&]:[width:100%] [.nav-left_&]:[grid-column:2]",
  "[.nav-left_&]:[grid-row:1] [.nav-right_&]:[width:100%] [.nav-right_&]:[grid-column:2]",
  "[.nav-right_&]:[grid-row:1] [.nav-right_&]:[grid-column:1]",
  "[.nav-bottom_&]:[padding-bottom:65px] max-[780px]:[padding-right:22px]",
  "max-[780px]:[padding-left:22px] max-[560px]:[padding-right:16px]",
  "max-[560px]:[padding-left:16px] [.preview-fullwidth_.live-preview-frame_&]:[width:100%]",
  "[.preview-fullwidth_.live-preview-frame_&]:[max-width:var(--content-width,_1280px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[margin:0_auto]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding:0_clamp(22px,_6vw,_92px)] [padding-top:0]",
  "max-[560px]:[padding-top:20px]",
].join(" ");

export const categoryHeroClasses = [
  "category-hero [position:relative] [padding:54px_0_42px]",
  "[border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[&_h1]:[margin:10px_0_9px] [&_h1]:[font-family:var(--serif)]",
  "[&_h1]:[font-size:clamp(46px,_6vw,_67px)] [&_h1]:[font-weight:500]",
  "[&_h1]:[letter-spacing:-2px] [&_p]:[max-width:100%] [&_p]:[margin:0]",
  "[&_p]:[color:var(--muted)] [&_p]:[font-size:12px] [&_p]:[line-height:1.8]",
  "[&_p]:[white-space:pre-line] [&_p]:[overflow-wrap:anywhere] max-[560px]:[padding:40px_0_35px]",
  "max-[560px]:[&_h1]:[font-size:45px]",
].join(" ");

export const publicMainCategoryPageClasses = [
  "public-main public-not-found [.live-preview-frame_&]:[width:100%]",
  "[.live-preview-frame_&]:[padding:0_12px] [width:min(var(--content-width,_1120px),_100%)] [margin:0_auto]",
  "[padding:0_clamp(22px,_6vw,_80px)] [.nav-left_&]:[width:100%] [.nav-left_&]:[grid-column:2]",
  "[.nav-left_&]:[grid-row:1] [.nav-right_&]:[width:100%] [.nav-right_&]:[grid-column:2]",
  "[.nav-right_&]:[grid-row:1] [.nav-right_&]:[grid-column:1]",
  "[.nav-bottom_&]:[padding-bottom:65px] max-[780px]:[padding-right:22px]",
  "max-[780px]:[padding-left:22px] max-[560px]:[padding-right:16px]",
  "max-[560px]:[padding-left:16px] [.preview-fullwidth_.live-preview-frame_&]:[width:100%]",
  "[.preview-fullwidth_.live-preview-frame_&]:[max-width:var(--content-width,_1280px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[margin:0_auto]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding:0_clamp(22px,_6vw,_92px)]",
  "[&_>_span]:[color:var(--accent)] [&_>_span]:[font-size:25px] [min-height:calc(100vh_-_72px)]",
  "[display:flex] [flex-direction:column] [align-items:center] [justify-content:center]",
  "[text-align:center] [&_>_span]:[margin-bottom:14px] [&_h1]:[margin:0_0_8px]",
  "[&_h1]:[font-family:var(--serif)] [&_h1]:[font-size:38px] [&_h1]:[font-weight:500]",
  "[&_p]:[margin-bottom:20px] [&_p]:[color:var(--muted)] [&_p]:[font-size:12px]",
].join(" ");

export const aboutProfilePictureClasses = [
  "about-profile-picture [object-fit:cover] [width:clamp(100px,_16vw,_180px)]",
  "[height:clamp(120px,_19vw,_220px)] [float:none] [grid-column:1] [grid-row:1] [margin:0]",
  "[border-radius:var(--radius)] max-[560px]:[width:min(45vw,_150px)]",
  "max-[560px]:[height:min(55vw,_180px)] max-[560px]:[grid-column:1] max-[560px]:[grid-row:1]",
].join(" ");

export const homepageBannerClasses = [
  "homepage-banner [.live-preview-frame_&]:[margin-top:8px]",
  "[width:var(--page-viewport-width,_100vw)]",
  "[height:clamp(140px,_var(--banner-height,_42vh),_720px)] [position:relative] [left:50%]",
  "[margin:0] [overflow:hidden] [border-radius:0] [transform:translateX(-50%)]",
  "[&_img]:[width:100%] [&_img]:[height:100%] [&_img]:[display:block] [&_img]:[object-fit:cover]",
  "[&_img]:[object-position:var(--banner-position-x,_50%)_var(--banner-position-y,_50%)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[width:var(--page-viewport-width,_100vw)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[left:50%]",
  "[.preview-fullwidth_.live-preview-frame_&]:[margin:0]",
  "[.preview-fullwidth_.live-preview-frame_&]:[transform:translateX(-50%)]",
  "[.live-preview-frame_&]:[width:calc(100%_+_24px)] [.live-preview-frame_&]:[min-height:0]",
  "[.live-preview-frame_&]:[max-height:none] [.live-preview-frame_&]:[left:-12px]",
  "[.live-preview-frame_&]:[margin:0] [.live-preview-frame_&]:[border-radius:0]",
  "[.live-preview-frame_&]:[transform:none]",
].join(" ");

export const publicMainPortfolioHomeClasses = [
  "public-main [.live-preview-frame_&]:[width:100%] [.live-preview-frame_&]:[padding:0_12px] [min-width:0] [max-width:100%]",
  "[width:min(var(--content-width,_1120px),_100%)] [margin:0_auto] [padding:0_clamp(22px,_6vw,_80px)]",
  "[.nav-left_&]:[width:100%] [.nav-left_&]:[grid-column:2] [.nav-left_&]:[grid-row:1]",
  "[.nav-right_&]:[width:100%] [.nav-right_&]:[grid-column:1] [.nav-right_&]:[grid-row:1]",
  "[.nav-bottom_&]:[padding-bottom:65px]",
  "max-[780px]:[padding-right:22px] max-[780px]:[padding-left:22px]",
  "max-[560px]:[padding-right:16px] max-[560px]:[padding-left:16px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[width:100%]",
  "[.preview-fullwidth_.live-preview-frame_&]:[max-width:var(--content-width,_1280px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[margin:0_auto]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding:0_clamp(22px,_6vw,_92px)]",
].join(" ");

export const publicHeroClasses = [
  "[.live-preview-frame_&]:[min-height:200px] [.live-preview-frame_&]:[padding:25px_0]",
  "[.live-preview-frame_&_h1]:[margin:9px_0_6px]",
  "[.live-preview-frame_&_h1]:[font-size:clamp(20px,_3vw,_36px)]",
  "[.live-preview-frame_&_h1]:[letter-spacing:-1px] [min-height:410px] [position:relative]",
  "[display:flex] [flex-direction:column] [align-items:flex-start] [justify-content:center]",
  "[padding:68px_0_75px]",
  "[border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[.home-layout-centered_&]:[align-items:center]",
  "[.home-layout-centered:not(.has-profile)_&]:[justify-content:center]",
  "[&_h1]:[margin:19px_0_10px] [&_h1]:[font-family:var(--serif)]",
  "[&_h1]:[font-size:clamp(54px,_8vw,_92px)] [&_h1]:[font-weight:500]",
  "[&_h1]:[letter-spacing:-4px] [&_h1]:[line-height:1.06]",
  "[.public-site_&]:[padding-top:var(--hero-space-above,_68px)]",
  "[.public-site_&]:[padding-bottom:var(--hero-space-below,_75px)]",
  "max-[780px]:[.home-layout-split_&]:[grid-template-columns:minmax(140px,_.7fr)_minmax(0,_1.3fr)]",
  "max-[780px]:[.home-layout-split_&]:[gap:25px]",
  "max-[780px]:[.home-layout-split_&_h1]:[font-size:clamp(42px,_6vw,_68px)]",
  "max-[560px]:[min-height:340px] max-[560px]:[padding:55px_0]",
  "max-[560px]:[&_h1]:[font-size:clamp(46px,_13vw,_64px)]",
  "max-[560px]:[&_h1]:[letter-spacing:-2.5px]",
  "max-[560px]:[.home-layout-centered_&]:[min-height:370px]",
  "max-[560px]:[.home-layout-split_&_h1]:[font-size:clamp(46px,_13vw,_64px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[min-height:420px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding:clamp(70px,_12vw,_150px)_0]",
  "[.preview-fullwidth_.live-preview-frame_&_h1]:[margin:16px_0_12px]",
  "[.preview-fullwidth_.live-preview-frame_&_h1]:[font-size:calc(clamp(54px,_8vw,_92px)_*_var(--type-scale,_1))]",
  "[.preview-fullwidth_.live-preview-frame_&_h1]:[letter-spacing:-3px]",
  "[.public-site_&_h1]:[font-size:calc(clamp(54px,_8vw,_92px)_*_var(--type-scale,_1))]",
  "[.home-layout-split_&]:[justify-content:flex-start]",
  "[.home-layout-split_&]:[padding-top:clamp(72px,_12vw,_150px)]",
  "[.home-layout-editorial_&]:[display:grid]",
  "[.home-layout-editorial_&]:[grid-template-columns:minmax(0,_1.4fr)_minmax(150px,_.6fr)]",
  "[.home-layout-editorial_&]:[grid-template-areas:'copy_portrait']",
  "[.home-layout-editorial_&]:[align-items:center] [.home-layout-editorial_&]:[gap:35px]",
  "[.home-layout-editorial:not(.has-profile)_&]:[grid-template-columns:minmax(0,_1fr)]",
  "[.home-layout-editorial:not(.has-profile)_&]:[grid-template-areas:'copy']",
  "[.home-layout-split_&]:[display:grid]",
  "[.home-layout-split_&]:[grid-template-columns:minmax(180px,_.8fr)_minmax(0,_1.2fr)]",
  "[.home-layout-split_&]:[grid-template-areas:'portrait_copy']",
  "[.home-layout-split_&]:[align-items:center]",
  "[.home-layout-split_&]:[gap:clamp(24px,_6vw,_76px)]",
  "[.home-layout-split:not(.has-profile)_&]:[grid-template-columns:minmax(0,_1fr)]",
  "[.home-layout-split:not(.has-profile)_&]:[grid-template-areas:'copy']",
  "[.home-layout-minimal_&]:[min-height:300px] [.home-layout-minimal_&]:[display:grid]",
  "[.home-layout-minimal_&]:[grid-template-columns:minmax(0,_1fr)_auto]",
  "[.home-layout-minimal_&]:[grid-template-areas:'copy_portrait']",
  "[.home-layout-minimal_&]:[align-items:center] [.home-layout-minimal_&]:[gap:25px]",
  "[.home-layout-minimal_&]:[padding-top:45px] [.home-layout-minimal_&]:[padding-bottom:45px]",
  "[.home-layout-minimal:not(.has-profile)_&]:[grid-template-columns:minmax(0,_1fr)]",
  "[.home-layout-minimal:not(.has-profile)_&]:[grid-template-areas:'copy']",
  "max-[560px]:[.home-layout-editorial_&]:[min-height:340px]",
  "max-[560px]:[.home-layout-editorial_&]:[grid-template-columns:1fr]",
  "max-[560px]:[.home-layout-editorial_&]:[grid-template-areas:'portrait'_'copy']",
  "max-[560px]:[.home-layout-editorial_&]:[justify-items:start]",
  "max-[560px]:[.home-layout-editorial_&]:[gap:18px]",
  "max-[560px]:[.home-layout-editorial_&]:[padding:45px_0_55px]",
  "max-[560px]:[.home-layout-split_&]:[min-height:340px]",
  "max-[560px]:[.home-layout-split_&]:[grid-template-columns:1fr]",
  "max-[560px]:[.home-layout-split_&]:[grid-template-areas:'portrait'_'copy']",
  "max-[560px]:[.home-layout-split_&]:[justify-items:start]",
  "max-[560px]:[.home-layout-split_&]:[gap:18px]",
  "max-[560px]:[.home-layout-split_&]:[padding:45px_0_55px]",
  "max-[560px]:[.home-layout-minimal_&]:[min-height:340px]",
  "max-[560px]:[.home-layout-minimal_&]:[grid-template-columns:1fr]",
  "max-[560px]:[.home-layout-minimal_&]:[grid-template-areas:'portrait'_'copy']",
  "max-[560px]:[.home-layout-minimal_&]:[justify-items:start]",
  "max-[560px]:[.home-layout-minimal_&]:[gap:18px]",
  "max-[560px]:[.home-layout-minimal_&]:[padding:45px_0_55px]",
  "max-[560px]:[.home-layout-editorial:not(.has-profile)_&]:[grid-template-areas:'copy']",
  "max-[560px]:[.home-layout-split:not(.has-profile)_&]:[grid-template-areas:'copy']",
  "max-[560px]:[.home-layout-minimal:not(.has-profile)_&]:[grid-template-areas:'copy']",
].join(" ");

export const heroCopyClasses = [
  "hero-copy [.live-preview-frame_&_>_p]:[font-size:8px] [min-width:0]",
  "[.home-layout-editorial_&]:[grid-area:copy] [.home-layout-centered_&]:[order:2]",
  "[.home-layout-centered_&_>_p]:[margin-right:auto]",
  "[.home-layout-centered_&_>_p]:[margin-left:auto] [.home-layout-split_&]:[grid-area:copy]",
  "[.home-layout-minimal_&]:[grid-area:copy] [&_>_p]:[max-width:430px] [&_>_p]:[margin:0]",
  "[&_>_p]:[color:var(--muted)] [&_>_p]:[font-size:14px] [&_>_p]:[line-height:1.8]",
  "max-[560px]:[&_>_p]:[max-width:310px]",
  "max-[560px]:[&_>_p]:[font-size:12px]",
  "[.preview-fullwidth_.live-preview-frame_&_>_p]:[font-size:calc(12px_*_var(--type-scale,_1))]",
  "[.public-site_&_>_p]:[font-size:calc(12px_*_var(--type-scale,_1))]",
  "[.home-layout-split_&]:[max-width:700px] [.home-layout-split_&]:[margin-left:auto]",
].join(" ");

export const aboutSectionHeadingClasses = [
  "public-section-heading about-section-heading",
  sectionHeadingBaseClasses,
  "[margin-bottom:-12px] max-[560px]:[&_h2]:[font-size:24px]",
].join(" ");

export const aboutCopyClasses = [
  "about-copy [.live-preview-frame_&_h2]:[font-size:16px]",
  "[.live-preview-frame_&_>_p]:[font-size:8px] [min-width:0]",
  "[.preview-fullwidth_.live-preview-frame_&_>_p]:[font-size:calc(12px_*_var(--type-scale,_1))]",
  "[.preview-fullwidth_.live-preview-frame_&_h2]:[font-size:calc(31px_*_var(--type-scale,_1))]",
  "[.public-site_&_>_p]:[font-size:calc(12px_*_var(--type-scale,_1))] [display:grid]",
  "[grid-template-columns:auto_minmax(0,_1fr)] [align-items:start] [gap:22px]",
  "max-[780px]:[gap:16px] max-[560px]:[grid-template-columns:1fr]",
].join(" ");

export const aboutTextClasses = [
  "about-text [&_>_p]:[max-width:700px] [&_>_p]:[margin:0] [&_>_p]:[color:var(--muted)]",
  "[&_>_p]:[font-size:12px] [&_>_p]:[line-height:1.9] [&_>_p]:[white-space:pre-line]",
  "[min-width:0] [grid-column:2] [grid-row:1] max-[560px]:[grid-column:1]",
  "max-[560px]:[grid-row:2]",
].join(" ");

export const skillsListClasses = [
  "skills-list [.live-preview-frame_&_span]:[padding:4px_6px]",
  "[.live-preview-frame_&_span]:[font-size:6px] [display:flex] [flex-wrap:wrap] [gap:7px]",
  "[margin-top:10px] [&_span]:[padding:8px_11px]",
  "[&_span]:[border:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[&_span]:[border-radius:20px]",
  "[&_span]:[background:color-mix(in_srgb,_var(--surface)_78%,_transparent)]",
  "[&_span]:[color:var(--muted)] [&_span]:[font-size:9px]",
].join(" ");

export const aboutSectionClasses = [
  "about-section [.live-preview-frame_&]:[gap:10px] [.live-preview-frame_&]:[padding:16px_0]",
  "[display:grid] [grid-template-columns:minmax(0,_1fr)] [gap:28px]",
  "[margin-block:var(--section-spacing,_56px)] [padding:0_0_24px]",
  "[border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "max-[560px]:[grid-template-columns:1fr] max-[560px]:[gap:15px] max-[560px]:[padding:34px_0]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding-top:var(--section-spacing,_56px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding-bottom:var(--section-spacing,_56px)]",
].join(" ");

export const aboutContentPanelClasses = [
  "section-content-panel about-panel",
  sectionPanelFrameClasses,
  sectionPanelPaddingClasses,
  sectionPanelResetClasses,
  "[display:grid] [gap:24px]",
].join(" ");

export const experiencePublicClasses = [
  "[.live-preview-frame_&]:[padding:16px_0] [margin-block:var(--section-spacing,_56px)]",
  "[padding:0_0_24px] [border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding-top:var(--section-spacing,_56px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding-bottom:var(--section-spacing,_56px)]",
].join(" ");

export const experienceContentPanelClasses = [
  "experience-content-panel",
  sectionPanelFrameClasses,
  "[padding:clamp(12px,_2.4vw,_26px)]",
  sectionPanelResetClasses,
  "[.experience-layout-cards_&]:[border:0] [.experience-layout-cards_&]:[border-radius:0]",
  "[.experience-layout-cards_&]:[background:transparent]",
  "[.experience-layout-cards_&]:[padding:0]",
].join(" ");

export const experienceDescriptionClasses = [
  "experience-description [margin:0] [color:var(--muted)] [font-size:11px] [line-height:1.7]",
  "[white-space:pre-line]",
  "[.preview-fullwidth_.live-preview-frame_&]:[font-size:calc(12px_*_var(--type-scale,_1))]",
  "[.public-site_&]:[font-size:calc(12px_*_var(--type-scale,_1))]",
  "[.experience-layout-compact_.experience-public-item_&]:[display:none]",
].join(" ");

export const experiencePublicItemClasses = [
  "experience-public-item [.experience-layout-timeline_&:first-child]:[border-top:0]",
  "[.experience-layout-compact_&:first-child]:[border-top:0]",
  "[display:grid] [grid-template-columns:minmax(130px,_.5fr)_minmax(0,_1.5fr)] [gap:28px]",
  "[padding:18px_0] [border-top:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[&_h3]:[margin:0_0_4px] [&_h3]:[font-family:var(--serif)] [&_h3]:[font-size:18px]",
  "[&_h3]:[font-weight:500] max-[560px]:[grid-template-columns:1fr] max-[560px]:[gap:8px]",
  "[.public-site_&_h3]:[font-family:var(--serif)] [.experience-layout-cards_&]:[display:block]",
  "[.experience-layout-cards_&]:[padding:18px]",
  "[.experience-layout-cards_&]:[border:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[.experience-layout-cards_&]:[border-radius:var(--radius)]",
  "[.experience-layout-cards_&]:[background:color-mix(in_srgb,_var(--surface)_var(--section-container-opacity,_88%),_transparent)]",
  "[.experience-layout-compact_&]:[grid-template-columns:minmax(100px,_.3fr)_minmax(0,_1fr)]",
  "[.experience-layout-compact_&]:[gap:18px] [.experience-layout-compact_&]:[padding:12px_0]",
  "[.experience-layout-compact_&_h3]:[margin-bottom:2px]",
  "[.experience-layout-compact_&_h3]:[font-size:calc(15px_*_var(--type-scale,_1))]",
  "max-[560px]:[.experience-layout-compact_&]:[grid-template-columns:1fr]",
  "max-[560px]:[.experience-layout-compact_&]:[gap:5px]",
].join(" ");

export const experiencePublicMetaClasses = [
  "experience-public-meta [display:grid] [align-content:start] [gap:5px] [color:var(--muted)]",
  "[font-size:10px] [.experience-layout-cards_&]:[display:flex]",
  "[.experience-layout-cards_&]:[flex-wrap:wrap] [.experience-layout-cards_&]:[gap:6px_12px]",
  "[.experience-layout-cards_&]:[margin-bottom:12px]",
].join(" ");

export const contentPanelClasses = [
  "section-content-panel",
  sectionPanelFrameClasses,
  sectionPanelPaddingClasses,
  sectionPanelResetClasses,
].join(" ");

export const publicWorkClasses = [
  "public-work [.live-preview-frame_&]:[padding:16px_0]",
  "[margin-block:var(--section-spacing,_56px)] [padding:0_0_24px] max-[560px]:[padding-top:38px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding-top:var(--section-spacing,_56px)]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding-bottom:var(--section-spacing,_56px)]",
].join(" ");

export const publicFooterClasses = [
  "[min-height:57px] [justify-content:space-between] [align-items:center] [gap:12px]",
  "[border-top:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)] [color:var(--muted)]",
  "[font-size:9px] [&_a]:[color:var(--muted)] [&_a]:[text-decoration:none]",
  "[&_a_span]:[color:var(--accent)] max-[560px]:[font-size:8px] [min-height:0] [display:block]",
  "[padding:24px_0] [border-top:0] [&_nav_a]:[color:var(--muted)]",
  "[&_nav_a]:[font-size:calc(10px_*_var(--type-scale,_1))] [&_nav_a]:[text-decoration:none]",
  "[&_>_a]:[color:var(--muted)] [&_>_a]:[font-size:calc(10px_*_var(--type-scale,_1))]",
  "[&_>_a]:[text-decoration:none] [&_nav_a:hover]:[color:var(--accent)]",
  "[&_>_a:hover]:[color:var(--accent)]",
].join(" ");

export const footerContentPanelClasses = [
  "section-content-panel footer-content-panel",
  sectionPanelFrameClasses,
  sectionPanelPaddingClasses,
  sectionPanelResetClasses,
  "[display:block] [.footer-layout-floating_&]:[padding:22px]",
  "[.footer-layout-floating_&]:[border:1px_solid_color-mix(in_srgb,_var(--ink)_12%,_transparent)]",
  "[.footer-layout-floating_&]:[background:color-mix(in_srgb,_var(--surface)_var(--section-container-opacity,_88%),_transparent)]",
  "[.footer-layout-rounded_&]:[padding:22px]",
  "[.footer-layout-rounded_&]:[border:1px_solid_color-mix(in_srgb,_var(--ink)_12%,_transparent)]",
  "[.footer-layout-rounded_&]:[background:color-mix(in_srgb,_var(--surface)_var(--section-container-opacity,_88%),_transparent)]",
  "[.footer-layout-floating_&]:[width:min(100%_-_32px,_1120px)]",
  "[.footer-layout-floating_&]:[margin:0_auto] [.footer-layout-floating_&]:[border-radius:12px]",
  "[.footer-layout-rounded_&]:[width:min(100%,_1120px)]",
  "[.footer-layout-rounded_&]:[margin:0_auto]",
  "[.footer-layout-rounded_&]:[border-radius:clamp(18px,_3vw,_36px)]",
  "[.footer-layout-full-width_&]:[width:var(--page-viewport-width,_100vw)]",
  "[.footer-layout-full-width_&]:[position:relative] [.footer-layout-full-width_&]:[left:50%]",
  "[.footer-layout-full-width_&]:[margin-left:calc(var(--page-viewport-width,_100vw)_/_-2)]",
  "[.footer-layout-full-width_&]:[padding:24px_clamp(22px,_6vw,_92px)]",
  "[.footer-layout-full-width_&]:[border-radius:0]",
].join(" ");

export const footerContentInnerClasses = [
  "footer-content-inner [width:100%] [max-width:var(--content-width,_1120px)] [margin:0_auto]",
  "[display:grid] [grid-template-columns:repeat(auto-fit,_minmax(130px,_1fr))]",
  "[justify-items:start] [gap:14px_22px]",
].join(" ");

export const featuredProjectClasses = [
  "featured-project [display:flex] [flex-direction:column] [overflow:hidden]",
  "[border:1px_var(--line-style)_color-mix(in_srgb,_var(--ink)_12%,_transparent)]",
  "[border-radius:var(--radius)] [background:var(--surface)]",
  "max-[560px]:[grid-template-columns:1fr]",
].join(" ");

export const featuredCopyClasses = [
  "featured-copy [width:100%] [align-self:center] [padding:clamp(24px,_5vw,_54px)]",
  "[text-align:center] [&_>_h2]:[margin:10px_0_8px] [&_>_h2]:[font-family:var(--serif)]",
  "[&_>_h2]:[font-size:28px] [&_>_h2]:[font-weight:500] max-[560px]:[padding:20px]",
  "max-[560px]:[&_>_h2]:[font-size:24px] [.public-site_&_>_h2]:[font-family:var(--serif)]",
].join(" ");

export const proofContentClasses = [
  "proof-content [padding-top:18px]",
  "[border-top:1px_solid_color-mix(in_srgb,_var(--ink)_9%,_transparent)]",
  "[.featured-copy_&_h3]:[margin-top:18px]",
  "[&_h3]:[margin:14px_0_7px] [&_h3]:[font-family:var(--serif)] [&_h3]:[font-size:17px]",
  "[&_h3]:[font-weight:500] [&_p]:[margin:0_0_10px] [&_p]:[color:var(--muted)]",
  "[&_p]:[font-size:10px] [&_p]:[line-height:1.8] [&_p]:[white-space:pre-line]",
].join(" ");

export const projectHoverDescriptionClasses = [
  "project-hover-description [position:absolute] [inset:0] [display:flex] [align-items:end]",
  "[padding:14px] [background:color-mix(in_srgb,_var(--surface)_92%,_var(--page-bg))]",
  "[color:var(--ink)] [font-size:10px] [line-height:1.6] [opacity:0] [transform:translateY(5px)]",
  "[transition:opacity_.16s_ease,_transform_.16s_ease]",
  "[.projects-hover-preview_.public-gallery-card:hover_&]:[opacity:1]",
  "[.projects-hover-preview_.public-gallery-card:hover_&]:[transform:translateY(0)]",
  "[.projects-hover-preview_.public-gallery-card:focus-within_&]:[opacity:1]",
  "[.projects-hover-preview_.public-gallery-card:focus-within_&]:[transform:translateY(0)]",
  "[.projects-hover-preview_.public-gallery-card:hover_&]:[visibility:visible]",
  "[.projects-hover-preview_.public-gallery-card:hover_&]:[transition-delay:0s]",
  "[.projects-hover-preview_.public-gallery-card:focus-within_&]:[visibility:visible]",
  "[.projects-hover-preview_.public-gallery-card:focus-within_&]:[transition-delay:0s]",
  "[.projects-hover-preview_&]:[align-items:center]",
  "[.projects-hover-preview_&]:[padding:clamp(14px,_3vw,_28px)]",
  "[.projects-hover-preview_&]:[border:1px_var(--line-style,_solid)_color-mix(in_srgb,_var(--ink)_18%,_transparent)]",
  "[.projects-hover-preview_&]:[border-radius:inherit]",
  "[.projects-hover-preview_&]:[background:color-mix(in_srgb,_var(--surface)_var(--project-popup-opacity,_96%),_transparent)]",
  "[.projects-hover-preview_&]:[color:var(--ink)]",
  "[.projects-hover-preview_&]:[font-family:var(--font-body,_'DM_Sans',_sans-serif)]",
  "[.projects-hover-preview_&]:[font-size:calc(12px_*_var(--type-scale,_1))]",
  "[.projects-hover-preview_&]:[line-height:1.7] [.projects-hover-preview_&]:[text-align:left]",
  "[.projects-hover-preview_&]:[backdrop-filter:blur(4px)]",
  "[.projects-hover-preview_&]:[opacity:1] [.projects-hover-preview_&]:[visibility:hidden]",
  "[.projects-hover-preview_&]:[transform:translateY(100%)]",
  "[.projects-hover-preview_&]:[transition:transform_.42s_cubic-bezier(.22,.75,.25,1),_visibility_0s_linear_.42s]",
].join(" ");

export const publicGalleryCardClasses = [
  "public-gallery-card [display:flex] [min-width:0] [flex-direction:column] [align-items:stretch] [overflow:hidden] [padding:0]",
  "[border:1px_var(--line-style)_color-mix(in_srgb,_var(--ink)_12%,_transparent)]",
  "[border-radius:var(--radius)] [background:var(--surface)] [color:var(--ink)]",
  "[text-align:left] [transition:transform_.18s_ease,_box-shadow_.18s_ease]",
  "[.projects-hover-preview_&]:[position:relative]",
].join(" ");

export const publicGalleryCoverClasses = [
  "[.live-preview-frame_&]:[height:54px]",
  "[height:clamp(100px,_calc(450px_/_var(--project-columns,_3)),_190px)] [position:relative]",
  "[display:grid] [place-items:center] [overflow:hidden] [background-position:center]",
  "[background-size:cover] [&_i]:[color:#fffaf3] [&_i]:[font-family:var(--serif)]",
  "[&_i]:[font-size:43px] [&_i]:[font-style:italic] [&_i]:[text-shadow:0_1px_5px_#44362d30]",
  "[&_small]:[position:absolute] [&_small]:[right:10px] [&_small]:[bottom:10px]",
  "[&_small]:[padding:7px_9px] [&_small]:[border-radius:5px] [&_small]:[background:#fffdf0dd]",
  "[&_small]:[color:#514a43] [&_small]:[font-size:8px] [&_small]:[opacity:0]",
  "[&_small]:[transform:translateY(3px)]",
  "[&_small]:[transition:opacity_.16s_ease,_transform_.16s_ease]",
  "[.public-gallery-card:hover_&_small]:[opacity:1]",
  "[.public-gallery-card:hover_&_small]:[transform:translateY(0)]",
  "[.public-gallery-card:focus-within_&_small]:[opacity:1]",
  "[.public-gallery-card:focus-within_&_small]:[transform:translateY(0)]",
  "max-[560px]:[height:185px] max-[560px]:[&_small]:[opacity:1]",
  "max-[560px]:[&_small]:[transform:none]",
  "[.preview-fullwidth_.live-preview-frame_&]:[height:clamp(100px,_calc(450px_/_var(--project-columns,_3)),_190px)]",
].join(" ");

export const publicGalleryCopyClasses = [
  "public-gallery-copy [.live-preview-frame_&]:[gap:3px] [.live-preview-frame_&]:[padding:6px]",
  "[.live-preview-frame_&_>_b]:[font-size:9px]",
  "[.live-preview-frame_&_>_span:nth-of-type(2)]:[font-size:6px] [display:grid] [gap:7px]",
  "[padding:15px] [&_>_b]:[font-family:var(--serif)]",
  "[&_>_b]:[font-size:clamp(13px,_calc(22px_/_var(--project-columns,_3)),_18px)]",
  "[&_>_b]:[font-weight:500] [&_>_span:nth-of-type(2)]:[display:-webkit-box]",
  "[&_>_span:nth-of-type(2)]:[overflow:hidden] [&_>_span:nth-of-type(2)]:[color:var(--muted)]",
  "[&_>_span:nth-of-type(2)]:[font-size:10px] [&_>_span:nth-of-type(2)]:[line-height:1.6]",
  "[&_>_span:nth-of-type(2)]:[-webkit-box-orient:vertical]",
  "[&_>_span:nth-of-type(2)]:[-webkit-line-clamp:2]",
  "[.preview-fullwidth_.live-preview-frame_&]:[gap:7px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding:15px]",
  "[.preview-fullwidth_.live-preview-frame_&_>_b]:[font-size:clamp(13px,_calc(22px_/_var(--project-columns,_3)),_18px)]",
  "[.preview-fullwidth_.live-preview-frame_&_>_span:nth-of-type(2)]:[font-size:10px]",
  "[.public-site_&_>_b]:[font-family:var(--serif)]",
].join(" ");

export const storyBodyClasses = [
  "story-body [&_h3]:[margin:14px_0_7px] [&_h3]:[font-family:var(--serif)]",
  "[&_h3]:[font-size:17px] [&_h3]:[font-weight:500] [&_p]:[margin:0_0_10px]",
  "[&_p]:[color:var(--muted)] [&_p]:[font-size:10px] [&_p]:[line-height:1.8]",
  "[&_p]:[white-space:pre-line] [.story-modal_&]:[padding-top:7px]",
  "[.story-modal_&]:[border-top:1px_solid_var(--line)]",
  "[.public-site_.story-modal_&_h3]:[color:var(--ink)]",
  "[.public-site_.story-modal_&_p]:[color:var(--muted)]",
].join(" ");

export const contactLinkClasses = [
  "contact-link [.live-preview-frame_&]:[font-size:7px] [color:var(--muted)] [font-size:10px]",
  "[text-decoration:none] [transition:color_.15s_ease] [&:hover]:[color:var(--accent)]",
  "[&_span]:[margin-left:4px] [&_span]:[color:var(--accent)] [.nav-left_&]:[margin-top:auto]",
  "[.nav-right_&]:[margin-top:auto] max-[780px]:[font-size:9px] max-[560px]:[font-size:8px]",
  "max-[560px]:[white-space:nowrap] max-[560px]:[.nav-left_&]:[margin:0]",
  "max-[560px]:[.nav-right_&]:[margin:0]",
  "[.preview-fullwidth_.live-preview-frame_&]:[font-size:calc(10px_*_var(--type-scale,_1))]",
  "[.public-site_&]:[font-size:calc(10px_*_var(--type-scale,_1))]",
].join(" ");

const publicHeaderPreviewClasses = [
  "public-header [.live-preview-frame_&]:[min-height:44px]",
  "[.live-preview-frame_&]:[position:relative] [.live-preview-frame_&]:[gap:8px]",
  "[.live-preview-frame_&]:[padding:0_10px] [.live-preview-frame_&_nav]:[gap:var(--nav-gap,_8px)]",
  "[.live-preview-frame_&_nav_a]:[font-size:calc(var(--nav-font-size,_12px)_*_.65)]",
].join(" ");

const publicHeaderBaseClasses = [
  "[min-height:72px] [position:sticky] [z-index:4] [top:0]",
  "[display:flex] [align-items:center] [gap:30px] [padding:0_clamp(22px,_6vw,_92px)]",
  "[border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_9%,_transparent)]",
  "[background:color-mix(in_srgb,_var(--page-bg)_89%,_white_11%)] [backdrop-filter:blur(15px)]",
  "[&_nav]:[min-width:0] [&_nav]:[flex:1] [&_nav]:[display:flex] [&_nav]:[align-items:center]",
  "[&_nav]:[justify-content:var(--nav-link-alignment,_center)] [&_nav]:[gap:var(--nav-gap,_23px)] [&_nav]:[overflow-x:auto]",
  "[&_nav]:[margin:auto] [&_nav]:[scrollbar-width:none] [&_nav]:[white-space:nowrap]",
  "[&_nav_a]:[display:inline-flex] [&_nav_a]:[align-items:center] [&_nav_a]:[padding:var(--nav-link-padding-y,_0px)_var(--nav-link-padding-x,_0px)]",
  "[&_nav_a]:[border-radius:var(--nav-radius,_0px)] [&_nav_a]:[background:var(--nav-link-bg,_transparent)]",
  "[&_nav_a]:[color:var(--nav-link-text,var(--muted))] [&_nav_a]:[font-family:var(--nav-font-family,var(--font-body))]",
  "[&_nav_a]:[font-size:var(--nav-font-size,10px)] [&_nav_a]:[text-decoration:none]",
  "[&_nav_a]:[transition:color_.15s_ease] [&_nav_a:hover]:[color:var(--accent)]",
  "[.nav-hover-background_&_nav_a:hover]:[background:var(--nav-hover-bg)]",
  "[.nav-hover-background_&_nav_a:hover]:[color:var(--nav-hover-text)]",
].join(" ");

const publicHeaderSideNavigationClasses = [
  "[.nav-left_&]:[height:100vh] [.nav-left_&]:[position:sticky] [.nav-left_&]:[top:0]",
  "[.nav-left_&]:[grid-column:1] [.nav-left_&]:[grid-row:1]",
  "[.nav-left_&]:[flex-direction:column] [.nav-left_&]:[align-items:stretch]",
  "[.nav-left_&]:[gap:35px] [.nav-left_&]:[padding:35px_24px]",
  "[.nav-left_&]:[border-right:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[.nav-left_&]:[border-bottom:0] [.nav-right_&]:[height:100vh]",
  "[.nav-right_&]:[position:sticky] [.nav-right_&]:[top:0] [.nav-right_&]:[grid-column:1]",
  "[.nav-right_&]:[grid-row:1] [.nav-right_&]:[flex-direction:column]",
  "[.nav-right_&]:[align-items:stretch] [.nav-right_&]:[gap:35px]",
  "[.nav-right_&]:[padding:35px_24px]",
  "[.nav-right_&]:[border-right:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "[.nav-right_&]:[border-bottom:0] [.nav-left_&_nav]:[max-height:calc(100vh_-_180px)]",
  "[.nav-left_&_nav]:[width:100%] [.nav-left_&_nav]:[flex:1] [.nav-left_&_nav]:[align-items:center]",
  "[.nav-left_&_nav]:[justify-content:center] [.nav-left_&_nav]:[flex-direction:column]",
  "[.nav-left_&_nav]:[gap:var(--nav-gap,_17px)]",
  "[.nav-left_&_nav]:[overflow-y:auto] [.nav-left_&_nav]:[margin:0]",
  "[.nav-left_&_nav]:[white-space:normal] [.nav-left_&_nav_a]:[width:100%]",
  "[.nav-left_&_nav_a]:[justify-content:center] [.nav-right_&_nav]:[max-height:calc(100vh_-_180px)]",
  "[.nav-right_&_nav]:[width:100%] [.nav-right_&_nav]:[flex:1] [.nav-right_&_nav]:[align-items:center]",
  "[.nav-right_&_nav]:[justify-content:center] [.nav-right_&_nav]:[flex-direction:column]",
  "[.nav-right_&_nav]:[gap:var(--nav-gap,_17px)]",
  "[.nav-right_&_nav]:[overflow-y:auto] [.nav-right_&_nav]:[margin:0]",
  "[.nav-right_&_nav]:[white-space:normal] [.nav-right_&_nav_a]:[width:100%]",
  "[.nav-right_&_nav_a]:[justify-content:center]",
  "[.nav-right_&]:[grid-column:2]",
  "[.nav-right_&]:[border-right:0]",
  "[.nav-right_&]:[border-left:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
].join(" ");

const publicHeaderBottomNavigationClasses = [
  "[.nav-bottom_&]:[width:100%] [.nav-bottom_&]:[min-height:60px]",
  "[.nav-bottom_&]:[position:fixed] [.nav-bottom_&]:[top:auto] [.nav-bottom_&]:[bottom:0]",
  "[.nav-bottom_&]:[border-top:1px_solid_color-mix(in_srgb,_var(--ink)_9%,_transparent)]",
  "[.nav-bottom_&]:[border-bottom:0]",
].join(" ");

const publicHeaderResponsiveClasses = [
  "max-[780px]:[min-height:62px] max-[780px]:[gap:13px]",
  "max-[780px]:[padding:0_22px] max-[780px]:[.nav-left_&]:[padding:28px_17px]",
  "max-[780px]:[.nav-right_&]:[padding:28px_17px]",
  "max-[560px]:[min-height:58px] max-[560px]:[gap:9px]",
  "max-[560px]:[padding:0_14px]",
  "max-[560px]:[&_nav_a]:[max-width:72px] max-[560px]:[&_nav_a]:[overflow:hidden]",
  "max-[560px]:[&_nav_a]:[text-overflow:ellipsis]",
  "max-[560px]:[&_nav_a]:[white-space:nowrap] max-[560px]:[.nav-left_&]:[width:100%]",
  "max-[560px]:[.nav-left_&]:[height:auto] max-[560px]:[.nav-left_&]:[min-height:56px]",
  "max-[560px]:[.nav-left_&]:[position:sticky] max-[560px]:[.nav-left_&]:[top:0]",
  "max-[560px]:[.nav-left_&]:[z-index:4] max-[560px]:[.nav-left_&]:[display:flex]",
  "max-[560px]:[.nav-left_&]:[flex-direction:row] max-[560px]:[.nav-left_&]:[align-items:center]",
  "max-[560px]:[.nav-left_&]:[gap:8px] max-[560px]:[.nav-left_&]:[padding:0_11px]",
  "max-[560px]:[.nav-left_&]:[border:0]",
  "max-[560px]:[.nav-left_&]:[border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "max-[560px]:[.nav-right_&]:[width:100%] max-[560px]:[.nav-right_&]:[height:auto]",
  "max-[560px]:[.nav-right_&]:[min-height:56px] max-[560px]:[.nav-right_&]:[position:sticky]",
  "max-[560px]:[.nav-right_&]:[top:0] max-[560px]:[.nav-right_&]:[z-index:4]",
  "max-[560px]:[.nav-right_&]:[display:flex] max-[560px]:[.nav-right_&]:[flex-direction:row]",
  "max-[560px]:[.nav-right_&]:[align-items:center] max-[560px]:[.nav-right_&]:[gap:8px]",
  "max-[560px]:[.nav-right_&]:[padding:0_11px] max-[560px]:[.nav-right_&]:[border:0]",
  "max-[560px]:[.nav-right_&]:[border-bottom:1px_solid_color-mix(in_srgb,_var(--ink)_10%,_transparent)]",
  "max-[560px]:[.nav-left_&_nav]:[max-height:none] max-[560px]:[.nav-left_&_nav]:[flex:1]",
  "max-[560px]:[.nav-left_&_nav]:[flex-direction:row]",
  "max-[560px]:[.nav-left_&_nav]:[justify-content:var(--nav-link-alignment,_flex-start)]",
  "max-[560px]:[.nav-left_&_nav]:[gap:8px] max-[560px]:[.nav-left_&_nav]:[overflow-x:auto]",
  "max-[560px]:[.nav-left_&_nav]:[overflow-y:hidden] max-[560px]:[.nav-left_&_nav]:[margin:0]",
  "max-[560px]:[.nav-left_&_nav]:[white-space:nowrap]",
  "max-[560px]:[.nav-right_&_nav]:[max-height:none] max-[560px]:[.nav-right_&_nav]:[flex:1]",
  "max-[560px]:[.nav-right_&_nav]:[flex-direction:row]",
  "max-[560px]:[.nav-right_&_nav]:[justify-content:var(--nav-link-alignment,_flex-start)]",
  "max-[560px]:[.nav-right_&_nav]:[gap:8px] max-[560px]:[.nav-right_&_nav]:[overflow-x:auto]",
  "max-[560px]:[.nav-right_&_nav]:[overflow-y:hidden] max-[560px]:[.nav-right_&_nav]:[margin:0]",
  "max-[560px]:[.nav-right_&_nav]:[white-space:nowrap]",
  "max-[620px]:[.nav-left_&_nav_a]:[width:fit-content]",
  "max-[620px]:[.nav-right_&_nav_a]:[width:fit-content]",
  "max-[560px]:[.nav-bottom_&]:[min-height:54px]",
].join(" ");

const publicHeaderPreviewOverrides = [
  "[.preview-fullwidth_.live-preview-frame_&]:[min-height:72px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[gap:30px]",
  "[.preview-fullwidth_.live-preview-frame_&]:[padding:0_clamp(22px,_6vw,_92px)]",
  "[.preview-fullwidth_.live-preview-frame_&_nav]:[gap:var(--nav-gap,_24px)]",
].join(" ");

export const publicHeaderClasses = [
  publicHeaderPreviewClasses,
  publicHeaderBaseClasses,
  publicHeaderSideNavigationClasses,
  publicHeaderBottomNavigationClasses,
  publicHeaderResponsiveClasses,
  publicHeaderPreviewOverrides,
].join(" ");

export const publicBrandClasses = [
  "public-brand [&_span]:[color:var(--accent)] [.live-preview-frame_&]:[font-size:14px]",
  "[color:var(--ink)] [font-family:var(--serif)] [font-size:23px] [text-decoration:none]",
  "max-[560px]:[font-size:18px] [.preview-fullwidth_.live-preview-frame_&]:[font-size:23px]",
].join(" ");
