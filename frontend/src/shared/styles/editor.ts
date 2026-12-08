
export const pageHeadingClasses = [
  "page-heading [display:flex] [justify-content:space-between] [align-items:end] [gap:24px]",
  "[margin-bottom:34px] [&_h1]:[margin:11px_0_7px] [&_h1]:[font-family:var(--serif)]",
  "[&_h1]:[font-size:clamp(36px,_4vw,_48px)] [&_h1]:[font-weight:500]",
  "[&_h1]:[letter-spacing:-1.5px] [&_h1]:[line-height:1.14] [&_p]:[margin:0]",
  "[&_p]:[color:var(--muted)] [&_p]:[font-size:13px] max-[520px]:[align-items:start]",
  "max-[520px]:[flex-direction:column] max-[520px]:[gap:17px] max-[520px]:[margin-bottom:25px]",
  "max-[520px]:[&_h1]:[font-size:37px] max-[520px]:[&_p]:[max-width:280px]",
  "max-[520px]:[&_p]:[font-size:11px] max-[520px]:[&_p]:[line-height:1.6]",
  "[.settings-page:has(.preview-fullwidth)_>_&]:[display:none]",
].join(" ");

export const tipCardClasses = [
  "tip-card [display:flex] [align-items:start] [gap:13px] [margin-top:23px] [padding:16px_18px]",
  "[border:1px_solid_#e2e5e8] [border-radius:9px] [background:#f6f7f8] [&_p]:[margin:0]",
  "[&_p]:[color:#84796c] [&_p]:[font-size:10px] [&_p]:[line-height:1.7] [&_b]:[color:#5e554a]",
].join(" ");

export const categoryCopyClasses = [
  "category-copy [min-width:0] [flex:1] [&_h3]:[margin:0_0_4px] [&_h3]:[font-family:var(--serif)]",
  "[&_h3]:[font-size:17px] [&_h3]:[font-weight:500] [&_p]:[margin:0] [&_p]:[color:#918a81]",
  "[&_p]:[font-size:10px] [&_p]:[white-space:pre-line] [&_p]:[overflow-wrap:anywhere]",
  "max-[520px]:[flex:1] max-[520px]:[&_p]:[max-width:none] max-[520px]:[&_p]:[overflow:visible]",
  "max-[520px]:[&_p]:[text-overflow:clip] max-[520px]:[&_p]:[white-space:pre-line]",
  "[.child-row_&_h3]:[font-family:var(--font-body,_'DM_Sans',_sans-serif)]",
  "[.child-row_&_h3]:[font-size:12px] [.child-row_&_h3]:[font-weight:600]",
].join(" ");

export const categoryActionsMenuClasses = [
  "category-actions-menu [min-width:174px] [position:absolute] [z-index:4] [top:calc(100%_+_6px)]",
  "[right:0] [display:grid] [padding:5px] [border:1px_solid_#e4e6e8] [border-radius:8px]",
  "[background:#fff] [box-shadow:0_8px_24px_#29231d24] [&[hidden]]:[display:none]",
  "[&_button]:[padding:9px_10px] [&_button]:[border:0] [&_button]:[border-radius:4px]",
  "[&_button]:[background:transparent] [&_button]:[color:#4a4640] [&_button]:[text-align:left]",
  "[&_button]:[font-size:10px] [&_button]:[cursor:pointer] [&_button:hover]:[background:#f3f4f5]",
].join(" ");

export const categoryRowClasses = [
  "category-row child-row [min-height:78px] [display:flex] [align-items:center] [gap:13px]",
  "[padding:12px_17px] max-[520px]:[gap:8px] max-[520px]:[padding:10px]",
  "max-[520px]:[flex-wrap:wrap] [min-height:64px] [padding-left:30px]",
  "[border-top:1px_solid_#f3f0ec] max-[520px]:[padding-left:14px]",
].join(" ");

export const childCategoryIconClasses = [
  "child-icon [width:29px] [height:29px] [border-radius:8px]",
  "[background:#f0f2f4] [color:#626c75]",
  "[font-size:13px]",
].join(" ");

export const categoryTagListClasses = [
  "category-tag-list [display:flex] [flex-wrap:wrap] [gap:5px] [margin-top:8px]",
  "[&_span]:[padding:4px_7px] [&_span]:[border-radius:12px] [&_span]:[background:#f0f2f4]",
  "[&_span]:[color:#68717b] [&_span]:[font-size:8px] max-[520px]:[width:100%]",
  "max-[520px]:[margin-left:46px]",
].join(" ");

export const imageClearClasses = [
  "[width:34px] [height:34px] [display:grid] [place-items:center] [border:1px_solid_#e7e2dc]",
  "[border-radius:6px] [background:#fff] [color:#80645a] [font-size:19px] [line-height:1]",
  "[cursor:pointer] [&:hover]:[border-color:#b47561] [&:hover]:[color:#9c4e3e]",
].join(" ");

export const categoryMediaEditorClasses = [
  "category-media-editor [display:grid] [gap:12px] [padding:14px] [border:1px_solid_var(--line)]",
  "[border-radius:8px] [background:#f7f8f9] [&_>_h3]:[margin:0]",
  "[&_>_h3]:[font-family:var(--serif)] [&_>_h3]:[font-size:17px] [&_>_h3]:[font-weight:500]",
  "[&_input[type=file]]:[min-height:auto]",
].join(" ");

export const tabClasses = [
  "[display:flex] [align-items:center] [gap:8px] [position:relative] [border:0]",
  "[background:transparent] [color:#8b867f] [font-size:12px] [cursor:pointer]",
  "[&:hover]:[color:var(--ink)] [&.active]:[color:var(--ink)] [&.active]:[font-weight:600]",
  "max-[520px]:[gap:5px] max-[520px]:[font-size:10px]",
].join(" ");

export const tabCountClasses = [
  "tab-count [min-width:19px] [height:19px] [display:grid] [place-items:center] [padding:0_5px]",
  "[background:#f2efeb] [border-radius:20px] [color:#79746d] [font-size:10px]",
  "max-[520px]:[min-width:16px] max-[520px]:[height:16px] max-[520px]:[font-size:8px]",
].join(" ");

export const editorShellClasses = [
  "editor-shell [height:100dvh] [display:grid] [grid-template-rows:76px_58px_minmax(0,_1fr)]",
  "[overflow:hidden] max-[780px]:[grid-template-rows:65px_52px_minmax(0,_1fr)]",
  "max-[520px]:[grid-template-rows:59px_48px_minmax(0,_1fr)] [--editor-chrome-height:134px]",
  "[--preview-sidebar-width:clamp(460px,_46vw,_760px)]",
  "max-[900px]:[--preview-sidebar-width:min(86vw,_560px)]",
  "max-[780px]:[--editor-chrome-height:107px]",
  "max-[780px]:[--preview-sidebar-width:min(90vw,_520px)]",
  "max-[560px]:[--preview-sidebar-width:min(92vw,_480px)]",
].join(" ");

export const portfolioAvatarClasses = [
  "portfolio-avatar [width:34px] [height:34px] [display:grid] [place-items:center]",
  "[color:#4a525a] [font-family:var(--serif)] [background-color:#e8ebee]",
  "[background-position:center] [background-size:cover] [border-radius:50%]",
  "max-[520px]:[width:29px] max-[520px]:[height:29px]",
].join(" ");

export const portfolioNameClasses = [
  "portfolio-name [display:grid] [gap:3px] [&_b]:[font-size:13px] [&_b]:[font-weight:600]",
  "[&_small]:[color:#a29c95] [&_small]:[font-size:9px] [&_small]:[letter-spacing:1.1px]",
  "max-[520px]:[&_b]:[max-width:130px] max-[520px]:[&_b]:[overflow:hidden]",
  "max-[520px]:[&_b]:[text-overflow:ellipsis] max-[520px]:[&_b]:[white-space:nowrap]",
  "max-[520px]:[&_b]:[font-size:11px] max-[520px]:[&_small]:[font-size:8px]",
].join(" ");

export const saveStateClasses = [
  "[display:flex] [align-items:center] [gap:7px] [color:#8d8a82] [font-size:11px]",
  "[white-space:nowrap] [&_i]:[width:7px] [&_i]:[height:7px] [&_i]:[display:inline-block]",
  "[&_i]:[background:#7eaa86] [&_i]:[border-radius:50%] [&.save-error]:[color:#aa514a]",
  "[&.save-error_i]:[background:#c7655b] max-[520px]:[max-width:85px]",
  "max-[520px]:[overflow:hidden] max-[520px]:[font-size:9px]",
].join(" ");

export const tabsClasses = [
  "tabs [display:flex] [align-items:stretch] [gap:30px] [padding:0_clamp(22px,_5vw,_78px)]",
  "[background:#fff] [border-bottom:1px_solid_var(--line)] max-[780px]:[gap:21px]",
  "max-[780px]:[padding:0_19px] max-[520px]:[justify-content:space-between]",
  "max-[520px]:[gap:7px] max-[520px]:[padding:0_14px]",
].join(" ");

export const searchWrapClasses = [
  "search-wrap [width:min(330px,_100%)] [height:39px] [display:flex] [align-items:center]",
  "[gap:10px] [padding:0_12px] [border:1px_solid_#dfe2e5] [border-radius:7px] [background:#fff]",
  "[color:#747b83] [&_span]:[font-size:21px] [&_span]:[line-height:1] [&_input]:[width:100%]",
  "[&_input]:[padding:0] [&_input]:[border:0] [&_input]:[outline:0]",
  "[&_input]:[background:transparent] [&_input]:[color:var(--ink)] [&_input]:[font-size:11px]",
  "[&_input:focus-visible]:[outline:0]",
].join(" ");

export const projectCategoryPathsClasses = [
  "project-category-paths [display:flex] [flex-wrap:wrap] [gap:5px] [margin-top:8px]",
  "[margin:6px_0_8px] [&_span]:[padding:5px_8px] [&_span]:[border:1px_solid_#e8e1da]",
  "[&_span]:[border-radius:5px] [&_span]:[background:#f9f6f2] [&_span]:[color:#71685f]",
  "[&_span]:[font-size:9px] [&_span]:[font-weight:600]",
].join(" ");

export const projectCardClasses = [
  "project-card [min-width:0] [position:relative] [overflow:hidden]",
  "[border:1px_var(--line-style)_var(--line)] [border-radius:var(--radius)]",
  "[background:var(--surface)] [transition:transform_.2s_ease,_box-shadow_.2s_ease]",
  "[cursor:pointer] [&:focus-visible]:[outline:2px_solid_var(--accent)]",
  "[&:focus-visible]:[outline-offset:3px] [&:hover]:[transform:translateY(-3px)]",
  "[&:hover]:[box-shadow:0_11px_30px_#4c33200d] [&_h3]:[margin:9px_0_6px]",
  "[&_h3]:[font-family:var(--serif)] [&_h3]:[font-size:19px] [&_h3]:[font-weight:500]",
  "[&_h3]:[letter-spacing:-.3px]",
].join(" ");

export const projectCoverClasses = [
  "[height:174px] [position:relative] [display:grid] [place-items:center] [overflow:hidden]",
  "[background-position:center] [background-size:cover] max-[520px]:[height:190px]",
  "[&[style*='background-image']]:[background-position:center]",
  "[&[style*='background-image']]:[background-size:cover]",
].join(" ");

export const projectActionsMenuClasses = [
  "project-actions-menu [min-width:128px] [position:absolute] [z-index:3] [top:46px] [right:11px]",
  "[display:grid] [padding:5px] [border:1px_solid_#e8e2db] [border-radius:7px] [background:#fff]",
  "[box-shadow:0_8px_24px_#29231d24] [&[hidden]]:[display:none] [&_button]:[padding:8px_10px]",
  "[&_button]:[border:0] [&_button]:[background:transparent] [&_button]:[color:#4a4640]",
  "[&_button]:[text-align:left] [&_button]:[font-size:10px] [&_button]:[cursor:pointer]",
  "[&_button:hover]:[border-radius:4px] [&_button:hover]:[background:#f3f0ec]",
].join(" ");

export const useTemplateRowClasses = [
  "use-template-row [display:flex] [align-items:end] [gap:10px] [margin:0_0_16px] [padding:12px]",
  "[border:1px_solid_var(--line)] [border-radius:8px] [background:#f7f8f9] [&_label]:[flex:1]",
  "max-[560px]:[align-items:stretch] max-[560px]:[flex-direction:column]",
].join(" ");

export const proofHeadingClasses = [
  "proof-heading [display:flex] [justify-content:space-between] [align-items:end] [gap:12px]",
  "[margin-top:4px] [&_h3]:[margin:0_0_4px] [&_h3]:[font-family:var(--serif)]",
  "[&_h3]:[font-size:16px] [&_h3]:[font-weight:500] [&_p]:[margin:0] [&_p]:[color:#999188]",
  "[&_p]:[font-size:9px] max-[520px]:[align-items:start] max-[520px]:[flex-direction:column]",
].join(" ");

export const proofAddClasses = [
  "proof-add [display:flex] [flex-wrap:wrap] [gap:4px] [justify-content:end]",
  "[&_button]:[padding:5px_7px] [&_button]:[border:1px_solid_#e7e1d9]",
  "[&_button]:[border-radius:5px] [&_button]:[background:white] [&_button]:[color:#777067]",
  "[&_button]:[font-size:8px] [&_button]:[cursor:pointer] max-[520px]:[justify-content:start]",
].join(" ");

export const proofImageControlClasses = [
  "proof-image-control [display:grid] [gap:7px] [&_img]:[width:100%] [&_img]:[max-width:100%]",
  "[&_img]:[max-height:none] [&_img]:[justify-self:start] [&_img]:[border-radius:6px]",
  "[&_>_label]:[display:grid] [&_>_label]:[gap:5px] [&_>_label]:[color:#746d65]",
  "[&_>_label]:[font-size:9px] [&_>_label_output]:[color:#8d857c]",
  "[&_>_label_output]:[text-align:right]",
].join(" ");

export const proofImageSettingsClasses = [
  "proof-image-settings [&_>_label]:[display:grid] [&_>_label]:[gap:5px]",
  "[&_>_label]:[color:#746d65] [&_>_label]:[font-size:9px] [display:grid] [gap:8px]",
  "[padding:9px] [border:1px_solid_var(--line)] [border-radius:6px] [background:#fff]",
  "[&_summary]:[color:#6d675f] [&_summary]:[font-size:9px] [&_summary]:[font-weight:600]",
  "[&_summary]:[cursor:pointer] [&_>_label_select]:[min-height:30px]",
  "[&_>_label_select]:[padding:5px]",
  "[&_>_label_input[type=range]]:[width:100%]",
].join(" ");

export const proofBlockClasses = [
  "proof-block [display:grid] [grid-template-columns:58px_minmax(0,_1fr)_auto]",
  "[align-items:start] [gap:8px] [&_input]:[min-width:0] [&_textarea]:[min-width:0]",
  "[&_textarea]:[min-height:64px]",
  "[&_input[type=file]]:[min-height:auto] [&_input[type=file]]:[padding:7px]",
].join(" ");

export const proofBlockActionsClasses = [
  "proof-block-actions [display:grid] [grid-template-columns:repeat(3,_26px)] [gap:3px]",
  "[&_button]:[width:26px] [&_button]:[height:26px] [&_button]:[padding:0]",
  "[&_button]:[border:1px_solid_#e7e1d9] [&_button]:[border-radius:5px]",
  "[&_button]:[background:#fff] [&_button]:[color:#6d675f] [&_button]:[font-size:12px]",
  "[&_button]:[cursor:pointer] [&_button:disabled]:[opacity:.35]",
  "[&_button:disabled]:[cursor:not-allowed]",
].join(" ");

export const deleteButtonClasses = [
  "delete-button [border:0] [background:transparent] [color:#776d63] [font-size:10px]",
  "[cursor:pointer] [padding:5px] [color:#a39a91] [font-size:9px] [&:hover]:[color:#bb534e]",
  "[.proof-block-actions_&]:[border-color:transparent] [.proof-block-actions_&]:[font-size:16px]",
  "[.proof-block_&]:[font-size:16px] max-[520px]:[.category-row_>_&]:[font-size:8px]",
].join(" ");

export const tabPageClasses = [
  "tab-page settings-page [width:min(1120px,_100%)] [min-height:100%] [margin:0_auto]",
  "[padding:50px_clamp(22px,_5vw,_70px)_55px] max-[780px]:[padding:36px_22px_45px]",
  "max-[520px]:[padding:29px_16px_38px] [&:has(.settings-layout.preview-open)]:[width:100%]",
  "[&:has(.settings-layout.preview-open)]:[max-width:none]",
  "[&:has(.settings-layout.preview-open)]:[margin:0]",
  "[&:has(.settings-layout.preview-open)]:[padding-right:calc(var(--preview-sidebar-width)_+_clamp(22px,_5vw,_70px))]",
  "[&:has(.preview-fullwidth)]:[width:100%]",
  "[&:has(.preview-fullwidth)]:[height:calc(100dvh_-_var(--editor-chrome-height))]",
  "[&:has(.preview-fullwidth)]:[max-width:none] [&:has(.preview-fullwidth)]:[margin:0]",
  "[&:has(.preview-fullwidth)]:[padding:0] [&:has(.preview-fullwidth)]:[overflow:hidden]",
  "max-[900px]:[&:has(.settings-layout.preview-open)]:[width:min(1120px,_100%)]",
  "max-[900px]:[&:has(.settings-layout.preview-open)]:[max-width:none]",
  "max-[900px]:[&:has(.settings-layout.preview-open)]:[margin:0_auto]",
  "max-[900px]:[&:has(.settings-layout.preview-open)]:[padding-right:clamp(22px,_5vw,_70px)]",
  "max-[780px]:[&:has(.settings-layout.preview-open)]:[width:min(1120px,_100%)]",
].join(" ");

export const previewToggleTabClasses = [
  "preview-toggle-tab [width:30px] [min-height:96px] [position:fixed] [z-index:6]",
  "[top:calc(var(--editor-chrome-height)_+_22px)] [right:0] [display:flex] [align-items:center]",
  "[justify-content:center] [padding:10px_6px] [border:1px_solid_var(--line)] [border-right:0]",
  "[border-radius:7px_0_0_7px] [background:#fff] [color:#5f5a54] [font-size:9px]",
  "[font-weight:600] [writing-mode:vertical-rl] [cursor:pointer]",
  "[.preview-open_&]:[right:var(--preview-sidebar-width)]",
  "[.preview-open_&]:[border-right:1px_solid_var(--line)]",
  "[.preview-open_&]:[border-radius:7px_0_0_7px] [&:hover]:[color:var(--ink)]",
  "[&:hover]:[background:#f7f8f9] max-[560px]:[width:26px]",
  "max-[560px]:[min-height:82px] max-[560px]:[font-size:8px]",
].join(" ");

export const previewWidthTabClasses = [
  "preview-width-tab [width:30px] [min-height:66px] [position:fixed] [z-index:6]",
  "[top:calc(var(--editor-chrome-height)_+_132px)] [right:0] [display:flex] [align-items:center]",
  "[justify-content:center] [padding:10px_6px] [border:1px_solid_var(--line)] [border-right:0]",
  "[border-radius:7px_0_0_7px] [background:#fff] [color:#5f5a54] [font-size:9px]",
  "[font-weight:600] [writing-mode:vertical-rl] [cursor:pointer]",
  "[.preview-open_&]:[right:var(--preview-sidebar-width)]",
  "[.preview-open_&]:[border-right:1px_solid_var(--line)] [&:hover]:[color:var(--ink)]",
  "[&:hover]:[background:#f7f8f9]",
].join(" ");

export const settingsFormClasses = [
  "[display:grid] [gap:25px] [&_label]:[display:grid] [&_label]:[gap:7px]",
  "[&_.settings-section-content]:[gap:18px] [&_.settings-section-content_details[open]]:[display:grid]",
  "[&_.settings-section-content_details[open]]:[gap:16px] [&_.settings-section-content_details>summary]:[margin-bottom:5px]",
  "[&_label]:[color:#625c55] [&_label]:[font-size:10px] [&_label]:[font-weight:600]",
  "[&_textarea]:[width:100%] [&_textarea]:[min-height:38px] [&_textarea]:[padding:9px_11px]",
  "[&_textarea]:[border:1px_solid_#e7e2dc] [&_textarea]:[border-radius:6px]",
  "[&_textarea]:[background:#fff] [&_textarea]:[color:#38342f] [&_textarea]:[font-size:11px]",
  "[&_textarea]:[font-weight:400] [&_textarea]:[resize:vertical] [&_select]:[width:100%]",
  "[&_select]:[min-height:38px] [&_select]:[padding:9px_11px]",
  "[&_select]:[border:1px_solid_#e7e2dc] [&_select]:[border-radius:6px]",
  "[&_select]:[background:#fff] [&_select]:[color:#38342f] [&_select]:[font-size:11px]",
  "[&_select]:[font-weight:400] [&_select]:[resize:vertical] [&_textarea]:[min-height:60px]",
  "[&_textarea]:[line-height:1.5] [.settings-layout.preview-open_&]:[width:100%]",
  "[.settings-layout.preview-fullwidth_&]:[display:none]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[width:100%]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[min-height:38px]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[padding:9px_11px]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[border:1px_solid_#e7e2dc]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[border-radius:6px]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[background:#fff]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[color:#38342f]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[font-size:11px]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[font-weight:400]",
  "[&_input:not([type=color]):not([type=range]):not([type=checkbox]):not([type=file])]:[resize:vertical]",
  "[&_input[type=file]]:[width:100%] [&_input[type=file]]:[color:#817a72]",
  "[&_input[type=file]]:[font-size:10px]",
].join(" ");

export const previewCardClasses = [
  "[max-height:calc(100dvh_-_175px)] [position:sticky] [top:16px] [display:grid]",
  "[grid-template-rows:auto_minmax(0,_1fr)_auto] [gap:12px] [padding:14px]",
  "[border:1px_solid_var(--line)] [border-radius:10px] [background:#fff]",
  "max-[780px]:[position:static] max-[560px]:[max-height:75dvh] max-[560px]:[position:relative]",
  "max-[560px]:[top:auto] [&.hidden]:[display:none]",
  "[&:not(.hidden)]:[width:var(--preview-sidebar-width)] [&:not(.hidden)]:[height:auto]",
  "[&:not(.hidden)]:[max-height:none] [&:not(.hidden)]:[position:fixed]",
  "[&:not(.hidden)]:[z-index:5] [&:not(.hidden)]:[top:var(--editor-chrome-height)]",
  "[&:not(.hidden)]:[right:0] [&:not(.hidden)]:[bottom:0] [&:not(.hidden)]:[display:grid]",
  "[&:not(.hidden)]:[grid-template-rows:auto_minmax(0,_1fr)_auto] [&:not(.hidden)]:[gap:14px]",
  "[&:not(.hidden)]:[padding:18px] [&:not(.hidden)]:[border:0]",
  "[&:not(.hidden)]:[border-left:1px_solid_var(--line)] [&:not(.hidden)]:[border-radius:0]",
  "[&:not(.hidden)]:[background:#fff] [.preview-fullwidth_&:not(.hidden)]:[width:auto]",
  "[.preview-fullwidth_&:not(.hidden)]:[height:auto]",
  "[.preview-fullwidth_&:not(.hidden)]:[inset:var(--editor-chrome-height)_0_0]",
  "[.preview-fullwidth_&:not(.hidden)]:[padding:12px_30px_16px]",
  "max-[900px]:[&:not(.hidden)]:[box-shadow:-12px_0_34px_#2927221a]",
  "max-[780px]:[&:not(.hidden)]:[padding:14px]",
].join(" ");

export const livePreviewFrameClasses = [
  "live-preview-frame [display:block] [width:100%] [height:min(68dvh,_720px)] [min-height:420px] [border:0] [background:#fff]",
].join(" ");

export const backgroundDownloadClasses = [
  "[width:100%] [&.hidden]:[display:none] [display:inline-flex] [min-height:40px]",
  "[align-items:center] [justify-content:center] [gap:12px] [padding:0_17px]",
  "[border:1px_solid_transparent] [border-radius:8px] [font-size:11px] [font-weight:600]",
  "[text-decoration:none] [cursor:pointer]",
  "[transition:transform_.16s_ease,_background_.16s_ease] [&:hover]:[transform:translateY(-1px)]",
  "[&.dark-button]:[width:100%] [&.dark-button]:[justify-content:space-between]",
  "[&.dark-button]:[color:#fff] [&.dark-button]:[background:#302d29]",
  "[&.dark-button]:[font-size:10px] [.auth-card_&]:[min-height:42px]",
  "[.auth-card_&]:[justify-content:center]",
  "[.button&]:[min-height:34px] [.button&]:[border-color:var(--line)]",
  "[.button&]:[background:#fff] [.button&]:[color:#5f5a54]",
  "[.button&:hover]:[border-color:#c9b9ae] [.button&:hover]:[background:#fff]",
  "[&_span]:[color:#e8a08d]",
].join(" ");

export const advancedSettingsClasses = [
  "advanced-settings [border-top:1px_solid_var(--line)] [padding-top:12px]",
  "[&_>_summary]:[color:#625c55] [&_>_summary]:[font-size:10px] [&_>_summary]:[font-weight:600]",
  "[&_>_summary]:[cursor:pointer] [&_>_div]:[display:grid] [&_>_div]:[gap:13px]",
  "[&_>_div]:[padding-top:14px]",
].join(" ");

export const choiceClasses = [
  "[display:grid] [justify-items:start] [gap:3px] [padding:11px] [border:1px_solid_#e9e3dd]",
  "[border-radius:7px] [background:#fff] [text-align:left] [cursor:pointer]",
  "[&.selected]:[border-color:var(--accent)] [&.selected]:[box-shadow:0_0_0_1px_var(--accent)]",
  "[&_b]:[font-size:10px] [&_small]:[color:#979087] [&_small]:[font-size:9px]",
].join(" ");

export const choiceSwatchClasses = [
  "choice-swatch mono-swatch [width:100%] [height:30px] [margin-bottom:5px] [border-radius:4px]",
  "[display:flex] [align-items:center] [justify-content:space-between] [padding:4px_8px]",
  "[background:linear-gradient(90deg,_var(--swatch-background,_#f8f6f3)_50%,_var(--swatch-surface,_#fff)_50%)]",
  "[color:var(--swatch-text,_#292722)] [&_b]:[color:var(--swatch-text,_#292722)]",
  "[&_b]:[font-size:11px]",
].join(" ");

export const customColorsClasses = [
  "[display:grid] [grid-template-columns:1fr_1fr] [gap:12px] [&.hidden]:[display:none]",
  "[&_input[type=color]]:[width:34px] [&_input[type=color]]:[height:29px]",
  "[&_input[type=color]]:[padding:2px] [&_input[type=color]]:[border:1px_solid_#e7e2dc]",
  "[&_input[type=color]]:[border-radius:5px] [&_input[type=color]]:[background:white]",
  "[&_input[type=color]]:[cursor:pointer]",
].join(" ");

export const colorInputClasses = [
  "color-input [display:flex] [align-items:center] [gap:8px] [&_span]:[color:#817a72]",
  "[&_span]:[font-size:10px] [&_span]:[font-weight:400]",
  "[&_input[type=color]]:[width:34px] [&_input[type=color]]:[height:29px]",
  "[&_input[type=color]]:[padding:2px] [&_input[type=color]]:[border:1px_solid_#e7e2dc]",
  "[&_input[type=color]]:[border-radius:5px] [&_input[type=color]]:[background:white]",
  "[&_input[type=color]]:[cursor:pointer]",
].join(" ");

export const layoutChoiceClasses = [
  "[display:grid] [gap:8px] [padding:11px] [border:1px_solid_var(--line)] [border-radius:9px]",
  "[background:#fff] [text-align:left] [cursor:pointer] [&.selected]:[border-color:#b47561]",
  "[&.selected]:[box-shadow:0_0_0_2px_#b475611c] [&_b]:[font-size:11px]",
  "[&_small]:[color:var(--muted)] [&_small]:[font-size:9px] [&_small]:[line-height:1.5]",
  "[&_small]:[min-height:28px]",
].join(" ");

export const layoutPreviewClasses = [
  "layout-preview [height:58px] [display:flex] [flex-direction:column] [align-items:flex-start]",
  "[justify-content:center] [gap:5px] [padding:8px] [overflow:hidden] [border-radius:5px]",
  "[background:#f5f1eb] [&_i]:[width:42%] [&_i]:[height:4px] [&_i]:[display:block]",
  "[&_i]:[border-radius:3px] [&_i]:[background:#b9b1a7] [&_i:first-child]:[width:22%]",
  "[&_i:first-child]:[height:3px] [&_i:first-child]:[background:#d8a28e]",
  "[&_i:nth-child(2)]:[width:68%] [&_i:nth-child(2)]:[height:7px]",
  "[&_i:nth-child(2)]:[background:#8d857c] [&_i:last-child]:[width:44%]",
  "[&_i:last-child]:[background:#d8c6b8]",
].join(" ");

export const experienceHeadingClasses = [
  "experience-heading [display:flex] [align-items:start] [justify-content:space-between]",
  "[gap:10px] [&_h3]:[margin:0_0_4px] [&_h3]:[font-family:var(--serif)] [&_h3]:[font-size:17px]",
  "[&_h3]:[font-weight:500] [&_p]:[margin:0] [&_p]:[color:var(--muted)] [&_p]:[font-size:10px]",
  "max-[560px]:[align-items:start] max-[560px]:[flex-direction:column]",
].join(" ");

export const featuredProjectPickerClasses = [
  "featured-project-picker [display:grid] [grid-template-columns:repeat(2,_minmax(0,_1fr))]",
  "[gap:7px_12px] [margin:0] [padding:12px] [border:1px_solid_var(--line)] [border-radius:7px]",
  "[&_legend]:[padding:0_5px] [&_legend]:[color:#625c55] [&_legend]:[font-size:10px]",
  "[&_legend]:[font-weight:600] [&_>_p]:[grid-column:1_/_-1] [&_>_p]:[margin:0]",
  "[&_>_p]:[color:#8d867d] [&_>_p]:[font-size:9px] [&_>_span]:[grid-column:1_/_-1]",
  "[&_>_span]:[margin:0] [&_>_span]:[color:#8d867d] [&_>_span]:[font-size:9px]",
].join(" ");

export const footerLayoutChoiceClasses = [
  "[min-height:74px] [display:grid] [align-content:start] [gap:5px] [padding:10px]",
  "[border:1px_solid_var(--line)] [border-radius:7px] [background:#fff] [cursor:pointer]",
  "[&_input]:[accent-color:var(--accent)] [&.selected]:[border-color:var(--accent)]",
  "[&.selected]:[box-shadow:0_0_0_1px_color-mix(in_srgb,_var(--accent)_25%,_transparent)]",
  "[&_b]:[color:#423e39] [&_b]:[font-size:9px] [&_small]:[color:#8c857c]",
  "[&_small]:[font-size:8px] [&_small]:[font-weight:400] [&_small]:[line-height:1.4]",
].join(" ");

export const footerLayoutPickerClasses = [
  "footer-layout-picker [margin:0] [padding:0] [border:0] [&_legend]:[margin-bottom:8px]",
  "[&_legend]:[color:#625c55] [&_legend]:[font-size:10px] [&_legend]:[font-weight:600]",
  "[&_>_div]:[display:grid] [&_>_div]:[grid-template-columns:repeat(3,_minmax(0,_1fr))]",
  "[&_>_div]:[gap:8px] max-[760px]:[&_>_div]:[grid-template-columns:1fr]",
].join(" ");

export const sectionTitleClasses = [
  "section-title [display:flex] [align-items:center] [gap:13px] [margin:0] [cursor:pointer]",
  "[list-style:none] [&_>_i]:[width:8px] [&_>_i]:[height:8px] [&_>_i]:[margin-right:4px]",
  "[&_>_i]:[border-right:1.5px_solid_#8e877e] [&_>_i]:[border-bottom:1.5px_solid_#8e877e]",
  "[&_>_i]:[transform:rotate(45deg)_translateY(-2px)] [&_>_i]:[transition:transform_.16s_ease]",
  "[.settings-section[open]_>_&_>_i]:[transform:rotate(225deg)_translate(-2px,_-1px)]",
  "[&_h2]:[flex:1] [&_h2]:[margin:0]",
  "[&_h2]:[font-family:var(--font-body,_'DM_Sans',_sans-serif)] [&_h2]:[font-size:15px]",
  "[&_h2]:[font-weight:600]",
].join(" ");

export const projectTemplatePreviewClasses = [
  "[min-height:160px] [position:relative] [display:grid] [place-items:center] [color:#fff]",
  "[font-family:var(--serif)] [font-size:46px] [&_small]:[position:absolute]",
  "[&_small]:[right:12px] [&_small]:[bottom:12px] [&_small]:[padding:5px_8px]",
  "[&_small]:[border-radius:20px] [&_small]:[background:#ffffffd9] [&_small]:[color:#363b40]",
  "[&_small]:[font-family:'DM_Sans',_sans-serif] [&_small]:[font-size:8px]",
].join(" ");
