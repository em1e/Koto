
const modalFieldLabels = [
  "[&_label]:[display:grid] [&_label]:[gap:7px] [&_label]:[color:#625c55]",
  "[&_label]:[font-size:10px] [&_label]:[font-weight:600]",
].join(" ");

const modalTextareas = [
  "[&_textarea]:[width:100%] [&_textarea]:[min-height:38px] [&_textarea]:[padding:9px_11px]",
  "[&_textarea]:[border:1px_solid_#e7e2dc] [&_textarea]:[border-radius:6px]",
  "[&_textarea]:[background:#fff] [&_textarea]:[color:#38342f] [&_textarea]:[font-size:11px]",
  "[&_textarea]:[font-weight:400] [&_textarea]:[resize:vertical]",
].join(" ");

const modalSelects = [
  "[&_select]:[width:100%] [&_select]:[min-height:38px] [&_select]:[padding:9px_11px]",
  "[&_select]:[border:1px_solid_#e7e2dc] [&_select]:[border-radius:6px]",
  "[&_select]:[background:#fff] [&_select]:[color:#38342f] [&_select]:[font-size:11px]",
  "[&_select]:[font-weight:400] [&_select]:[resize:vertical]",
].join(" ");

const modalFormLayout = [
  "[&_h2]:[margin:9px_0_6px] [&_h2]:[font-family:var(--serif)]",
  "[&_h2]:[font-size:29px] [&_h2]:[font-weight:500]",
  "[&_form]:[display:grid] [&_form]:[gap:14px]",
  "[&_select[multiple]]:[min-height:88px]",
].join(" ");

const smallModalSurface = [
  "[max-height:min(90dvh,_900px)] [position:relative] [overflow-y:auto] [padding:30px]",
  "[border:1px_solid_#eee8e2] [border-radius:14px] [background:#fdfcfa]",
  "[box-shadow:0_25px_80px_#1e151533]",
  "max-[520px]:[width:100%] max-[520px]:[max-height:92dvh]",
  "max-[520px]:[padding:25px_20px] max-[520px]:[border-radius:15px_15px_0_0]",
  "[width:min(460px,_100%)]",
].join(" ");

const largeModalSurface = [
  "[width:min(620px,_100%)] [max-height:min(90dvh,_900px)]",
  "[position:relative] [overflow-y:auto] [padding:30px]",
  "[border:1px_solid_#eee8e2] [border-radius:14px] [background:#fdfcfa]",
  "[box-shadow:0_25px_80px_#1e151533]",
  "max-[520px]:[width:100%] max-[520px]:[max-height:92dvh]",
  "max-[520px]:[padding:25px_20px] max-[520px]:[border-radius:15px_15px_0_0]",
].join(" ");

const modalInputs = [
  "[&_input:not([type=hidden])]:[width:100%]",
  "[&_input:not([type=hidden])]:[min-height:38px]",
  "[&_input:not([type=hidden])]:[padding:9px_11px]",
  "[&_input:not([type=hidden])]:[border:1px_solid_#e7e2dc]",
  "[&_input:not([type=hidden])]:[border-radius:6px]",
  "[&_input:not([type=hidden])]:[background:#fff]",
  "[&_input:not([type=hidden])]:[color:#38342f]",
  "[&_input:not([type=hidden])]:[font-size:11px]",
  "[&_input:not([type=hidden])]:[font-weight:400]",
  "[&_input:not([type=hidden])]:[resize:vertical]",
].join(" ");

const commonModalFields = [
  modalFieldLabels,
  modalTextareas,
  modalSelects,
  modalFormLayout,
].join(" ");

const smallModalClasses = [
  "modal-small",
  commonModalFields,
  smallModalSurface,
  modalInputs,
].join(" ");

export const categoryModalClasses = `${smallModalClasses} category-modal`;
export const featureModalClasses = `${smallModalClasses} feature-modal`;

export const projectModalClasses = [
  commonModalFields,
  largeModalSurface,
  modalInputs,
].join(" ");

const storyModalTheme = [
  "[.public-site_&]:[overflow:hidden_auto] [.public-site_&]:[padding:0]",
  "[.public-site_&]:[border-color:color-mix(in_srgb,_var(--ink)_14%,_transparent)]",
  "[.public-site_&]:[border-radius:var(--radius)] [.public-site_&]:[background:var(--surface)]",
  "[.public-site_&]:[color:var(--ink)]",
  "[.public-site_&]:[scrollbar-color:color-mix(in_srgb,_var(--ink)_28%,_transparent)_transparent]",
  "[.public-site_&_h2]:[color:var(--ink)]",
].join(" ");

export const storyModalClasses = [
  "story-modal",
  commonModalFields,
  largeModalSurface,
  storyModalTheme,
  modalInputs,
].join(" ");

export const imagePositionControlClasses = [
  "image-position-control [display:grid] [grid-template-columns:1fr_1fr] [gap:8px_14px]",
  "[padding:11px_12px] [border:1px_solid_var(--line)] [border-radius:7px] [background:#fff]",
  "[&_>_span]:[grid-column:1_/_-1] [&_>_span]:[color:#625c55] [&_>_span]:[font-size:10px]",
  "[&_>_span]:[font-weight:600] [&_label]:[display:grid]",
  "[&_label]:[grid-template-columns:1fr_auto] [&_label]:[align-items:center]",
  "[&_label]:[gap:5px_8px] [&_output]:[color:#90887f] [&_output]:[font-size:9px]",
  "[&_output]:[font-weight:400]",
  "[&_input[type=range]]:[width:100%] [&_input[type=range]]:[grid-column:1_/_-1]",
  "[&_input[type=range]]:[accent-color:var(--accent)]",
].join(" ");
