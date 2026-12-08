
const buttonBaseUtilities = [
  "[display:inline-flex] [min-height:40px] [align-items:center] [justify-content:center]",
  "[gap:12px] [padding:0_17px] [border:1px_solid_transparent] [border-radius:8px]",
  "[font-size:11px] [font-weight:600] [text-decoration:none] [cursor:pointer]",
  "[transition:transform_.16s_ease,_background_.16s_ease] [&:hover]:[transform:translateY(-1px)]",
  "[&.dark-button]:[width:100%] [&.dark-button]:[justify-content:space-between]",
  "[&.dark-button]:[color:#fff] [&.dark-button]:[background:#302d29]",
  "[&.dark-button]:[font-size:10px] [.auth-card_&]:[min-height:42px]",
  "[.auth-card_&]:[justify-content:center]",
].join(" ");

export const outlineButtonClasses = [
  "button outline",
  buttonBaseUtilities,
  "[.button&:hover]:[border-color:#c9b9ae] [.button&:hover]:[background:#fff]",
  "[.button&]:[min-height:36px] [.button&]:[border-color:#e5dfd8]",
  "[.button&]:[background:transparent] [.button&]:[color:#514b45]",
  "[.button&_span]:[color:var(--accent)] [&_span]:[color:#e8a08d]",
].join(" ");

export const primaryButtonClasses = [
  "button primary",
  buttonBaseUtilities,
  "[.button&]:[color:var(--button-ink)] [.button&]:[background:var(--button-bg)]",
  "[.button&:hover]:[filter:brightness(.92)] [.button&_span]:[color:#e5a18e]",
  "[.public-site_.button&]:[color:var(--button-ink)]",
  "[.public-site_.button&]:[background:var(--button-bg)] [&_span]:[color:#e8a08d]",
].join(" ");

export const saveAppearanceButtonClasses = [
  "button primary save-appearance",
  buttonBaseUtilities,
  "[.button&]:[color:var(--button-ink)] [.button&]:[background:var(--button-bg)]",
  "[.button&:hover]:[filter:brightness(.92)] [.button&_span]:[color:#e5a18e]",
  "[.public-site_.button&]:[color:var(--button-ink)]",
  "[.public-site_.button&]:[background:var(--button-bg)] [width:100%] [&_span]:[color:#e8a08d]",
].join(" ");

export const saveAppearanceBottomButtonClasses = [
  "button primary save-appearance-bottom",
  buttonBaseUtilities,
  "[.button&]:[color:var(--button-ink)] [.button&]:[background:var(--button-bg)]",
  "[.button&:hover]:[filter:brightness(.92)] [.button&_span]:[color:#e5a18e]",
  "[.public-site_.button&]:[color:var(--button-ink)]",
  "[.public-site_.button&]:[background:var(--button-bg)] [width:100%] [margin-top:4px]",
  "[&_span]:[color:#e8a08d]",
].join(" ");

export const quietButtonClasses = [
  "button quiet",
  buttonBaseUtilities,
  "[.button&]:[min-height:34px] [.button&]:[border-color:var(--line)]",
  "[.button&]:[background:#fff] [.button&]:[color:#5f5a54]",
  "[.button&:hover]:[border-color:#c9b9ae] [.button&:hover]:[background:#fff]",
  "[&_span]:[color:#e8a08d]",
].join(" ");

export const logoutButtonClasses = [
  "button quiet logout-button",
  buttonBaseUtilities,
  "[.button&]:[min-height:34px] [.button&]:[border-color:var(--line)]",
  "[.button&]:[background:#fff] [.button&]:[color:#5f5a54]",
  "[.button&:hover]:[border-color:#c9b9ae] [.button&:hover]:[background:#fff]",
  "[white-space:nowrap] [&_span]:[color:#e8a08d]",
].join(" ");

export const previewButtonClasses = [
  "button quiet preview-button",
  buttonBaseUtilities,
  "[.button&]:[min-height:34px] [.button&]:[border-color:var(--line)]",
  "[.button&]:[background:#fff] [.button&]:[color:#5f5a54]",
  "[.button&:hover]:[border-color:#c9b9ae] [.button&:hover]:[background:#fff]",
  "max-[520px]:[min-height:30px] max-[520px]:[padding:0_9px] max-[520px]:[font-size:9px]",
  "[&_span]:[color:#e8a08d]",
].join(" ");
