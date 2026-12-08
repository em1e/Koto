import type { Skill } from "../domain/portfolio";
import { escapeHtml } from "./html";

export function renderSkillPicker(skills: Skill[], selectedIds: string[] = []): string {
  if (!skills.length) {
    return `<p class="[margin:0] [color:var(--muted)] [font-size:10px]">Add skills in Profile to connect them here.</p>`;
  }
  const selected = new Set(selectedIds);
  return `<fieldset class="[display:grid] [gap:7px] [margin:0] [padding:10px] [border:1px_solid_var(--line)] [border-radius:8px]">
    <legend class="[px:4px] [font-size:10px] [font-weight:600]">Skills</legend>
    ${skills.map((skill) => `<label class="checkbox-setting [display:flex] [align-items:center] [gap:8px] [font-size:10px]"><input type="checkbox" name="skillIds" value="${escapeHtml(skill.id)}" ${selected.has(skill.id) ? "checked" : ""} />${escapeHtml(skill.name)}</label>`).join("")}
  </fieldset>`;
}
