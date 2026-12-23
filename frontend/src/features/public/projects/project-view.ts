import type { Category, Portfolio, Project, ProofBlock } from "../../../domain/portfolio";
import { escapeHtml, isCategoryPubliclyVisible } from "../../../shared/html";
import { spotifyEmbedUrl, youtubeEmbedUrl, youtubePlayerUrl, youtubePlaylistEmbedUrl } from "../../../shared/media";
import { projectDateLabel } from "../../../shared/project-date";
import { coverToneClasses, formPlaceholderClasses } from "../../../shared/style-utilities";
import * as commonStyles from "../../../shared/styles/common";
import * as formStyles from "../../../shared/styles/forms";
import * as publicStyles from "../../../shared/styles/public";

// show the full proof for a featured project inline
export function renderFeaturedProject(
  project: Project,
  index: number,
  showDates = true,
  showTags = true,
  dateFormat: Portfolio["settings"]["projectDateFormat"] = "YYYY",
  details: {
    cover?: boolean;
    description?: boolean;
    story?: boolean;
    showProjectLinks?: boolean;
    linkSettings?: Portfolio["settings"];
    layout?: Portfolio["settings"]["featuredProjectLayout"];
    alignment?: Portfolio["settings"]["featuredProjectTextAlignment"];
  } = {},
  skillNames: string[] = [],
): string {
  const showCover = details.cover ?? true;
  const showDescription = details.description ?? true;
  const showStory = details.story ?? true;
  const image = project.cover || project.proof.find((block) => block.type === "image")?.value || "";
  const coverStyle = showCover && image
    ? `style="background-image:url('${escapeHtml(image)}');background-position:${project.coverPositionX}% ${project.coverPositionY}%"`
    : "";
  const dateLabel = projectDateLabel(project, dateFormat);
  const date = showDates && dateLabel
    ? `${escapeHtml(dateLabel)} · `
    : "";
  const allTags = [...project.tags, ...skillNames].filter((tag, tagIndex, values) => values.indexOf(tag) === tagIndex);
  const tags = showTags && allTags.length
    ? `
      <div class="tag-row [display:flex] [flex-wrap:wrap] [gap:5px] [margin-bottom:13px] [.public-gallery-copy_&]:[margin:0] [.featured-copy_&]:[justify-content:center] [.featured-copy_&]:[margin:13px_0_17px]">
        ${allTags.map((tag) => `<span class="${commonStyles.tagClasses}">${escapeHtml(tag)}</span>`).join("")}
      </div>
    `
    : "";
  const proof = showStory
    ? renderProofBlocks(project.proof, details.showProjectLinks === undefined)
      || `<p class="proof-placeholder [.proof-content_&]:[font-style:italic]">More about this project coming soon.</p>`
    : "";
  const projectLinks = details.showProjectLinks ? renderProjectLinks(project) : "";

  return `
    <article class="${publicStyles.featuredProjectClasses} featured-layout-${details.layout ?? "stacked"} featured-text-${details.alignment ?? "center"}">
      ${showCover ? `<div class="featured-cover ${coverToneClasses(index)} [width:100%] [min-height:clamp(250px,_42vw,_520px)] [display:grid] [place-items:center] [background-position:center] [background-size:cover] max-[780px]:[min-height:280px] max-[560px]:[min-height:205px]" ${coverStyle}>
      </div>` : ""}
      <div class="${publicStyles.featuredCopyClasses}">
        <div class="${commonStyles.projectMetaClasses}">${date}FEATURED PROJECT</div>
        <h2>${escapeHtml(project.title)}</h2>
        ${showDescription && project.description ? `<p class="featured-description [color:var(--muted)] [font-size:11px] [line-height:1.75]">${escapeHtml(project.description)}</p>` : ""}
        ${tags}
        ${showStory ? `<div class="${publicStyles.proofContentClasses}">${proof}</div>` : ""}
        ${projectLinks}
      </div>
    </article>
  `;
}

// render a project card for the gallery
export function renderGalleryCard(project: Project, portfolio: Portfolio, index: number, homepage = false): string {
  const categories = project.categoryIds
    .map((id) => portfolio.categories.find((item) => item.id === id))
    .filter((category): category is Category =>
      Boolean(category && isCategoryPubliclyVisible(category, portfolio.categories)),
    )
    .map((category) => category.name)
    .filter(Boolean);
  const image = project.cover || project.proof.find((block) => block.type === "image")?.value || "";
  const coverStyle = portfolio.settings.showProjectBanners && image
    ? `style="background-image:url('${escapeHtml(image)}');background-position:${project.coverPositionX}% ${project.coverPositionY}%"`
    : "";
  const video = portfolio.settings.showProjectVideoOnHover
    ? project.proof.find((block) => block.type === "youtube" && youtubeEmbedUrl(block.value))
    : undefined;
  const videoUrl = video ? autoplayYouTubeUrl(video.value) : "";
  const hoverDescriptionTag = portfolio.settings.projectHoverInfoPosition === "text" ? "div" : "span";
  const hoverDescription = portfolio.settings.showProjectHover && project.description
    ? `<${hoverDescriptionTag} class="${portfolio.settings.projectHoverInfoPosition === "text" ? "project-hover-description project-hover-description-text" : publicStyles.projectHoverDescriptionClasses}">${escapeHtml(project.description)}</${hoverDescriptionTag}>`
    : "";
  const hoverTint = portfolio.settings.projectHoverTint
    ? `<span class="project-card-tint" aria-hidden="true"></span>`
    : "";
  const readButton = portfolio.settings.showProjectReadButton
    ? `<button class="portfolio-button project-read-more" data-action="read-project" data-id="${escapeHtml(project.id)}">Read more</button>`
    : "";
  const description = !portfolio.settings.showProjectHover
    ? `<span class="project-card-description">${escapeHtml(project.description)}</span>`
    : "";
  const dateLabel = projectDateLabel(project, portfolio.settings.projectDateFormat);
  const date = portfolio.settings.showProjectDates && dateLabel
    ? ` · ${escapeHtml(dateLabel)}`
    : "";
  const skillNames = (project.skillIds ?? [])
    .map((id) => portfolio.settings.skillCatalog.find((skill) => skill.id === id)?.name)
    .filter((name): name is string => Boolean(name));
  const allTags = [...project.tags, ...skillNames].filter((tag, tagIndex, values) => values.indexOf(tag) === tagIndex);
  const tags = portfolio.settings.showProjectTags && allTags.length
    ? `
      <div class="tag-row project-card-tags [display:flex] [flex-wrap:wrap] [gap:5px] [margin-bottom:13px] [.public-gallery-copy_&]:[margin:0] [.featured-copy_&]:[justify-content:center] [.featured-copy_&]:[margin:13px_0_17px]">
        ${allTags.map((tag) => `<span class="${commonStyles.tagClasses}">${escapeHtml(tag)}</span>`).join("")}
      </div>
    `
    : "";
  const homepageLinks = homepage && portfolio.settings.showProjectLinksOnHomepage
    ? renderProjectButtonAnchors(project.proof)
    : "";
  const actions = readButton || homepageLinks
    ? `<div class="project-card-actions">${readButton}${homepageLinks}</div>`
    : "";

  return `
    <article class="${publicStyles.publicGalleryCardClasses} ${portfolio.settings.projectHoverLift ? "project-hover-lift" : "project-hover-still"} ${portfolio.settings.projectCardShadow ? "project-card-shadow" : "project-card-no-shadow"} ${portfolio.settings.projectCardTextOnHover ? "project-card-text-on-hover" : ""}" data-project-card ${videoUrl ? `data-hover-video="${escapeHtml(videoUrl)}"` : ""}>
      <button class="project-card-open [display:flex] [flex-direction:column] [align-items:stretch] [width:100%] [padding:0] [border:0] [background:transparent] [color:inherit] [text-align:left] [cursor:pointer]" data-action="read-project" data-id="${escapeHtml(project.id)}">
        <span class="public-gallery-cover ${coverToneClasses(index)} ${publicStyles.publicGalleryCoverClasses}" ${coverStyle}>
          ${hoverTint}
          ${portfolio.settings.projectHoverInfoPosition === "media" ? hoverDescription : ""}
        </span>
        <div class="${publicStyles.publicGalleryCopyClasses} project-card-copy">
          <span class="${commonStyles.projectMetaClasses}">${escapeHtml(categories.join(" · ") || "PROJECT")}${date}</span>
          <b>${escapeHtml(project.title)}</b>
          ${description}
          ${tags}
          ${portfolio.settings.projectHoverInfoPosition === "text" ? hoverDescription : ""}
        </div>
      </button>
      ${actions}
    </article>
  `;
}

function renderProjectLinks(project: Project): string {
  const links = renderProjectButtonAnchors(project.proof);
  if (!links) return "";
  return `<div class="project-link-buttons">${links}</div>`;
}

function renderProjectButtonAnchors(blocks: ProofBlock[]): string {
  const links = blocks.filter((block) => block.type === "button" && block.value && isWebUrl(block.url ?? ""));
  if (!links.length) return "";
  return links.map(renderProjectLinkButton).join("");
}

function renderProjectLinkButton(block: ProofBlock): string {
  return `<a class="portfolio-button project-link-button" href="${escapeHtml(block.url!)}" target="_blank" rel="noopener noreferrer">${escapeHtml(block.value)}</a>`;
}

function renderProofBlocks(
  blocks: ProofBlock[],
  showButtons = true,
  playerOptions?: { autoplay?: boolean; mute?: boolean; controls?: boolean; loop?: boolean },
): string {
  const rendered: string[] = [];
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]!;
    if (block.type !== "button") {
      rendered.push(renderProof(block, showButtons, playerOptions));
      continue;
    }
    if (!showButtons) continue;
    const group: ProofBlock[] = [];
    while (index < blocks.length && blocks[index]!.type === "button") {
      group.push(blocks[index]!);
      index += 1;
    }
    index -= 1;
    const buttons = renderProjectButtonAnchors(group);
    if (buttons) rendered.push(`<div class="project-link-buttons project-story-link-buttons">${buttons}</div>`);
  }
  return rendered.join("");
}

function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function autoplayYouTubeUrl(value: string): string {
  return youtubePlayerUrl(value, { autoplay: true, mute: true, controls: false, loop: true }) ?? "";
}

// build the expanded project story dialog.
function renderProjectModal(project: Project, portfolio: Portfolio): string {
  const coverHeight = project.popupCoverHeight ?? portfolio.settings.projectPopupCoverHeight;
  const cover = project.cover
    ? `
      <img class="story-cover [width:100%] [display:block] [object-fit:cover]" src="${escapeHtml(project.cover)}" alt="" style="height:${coverHeight}px;object-position:${project.coverPositionX}% ${project.coverPositionY}%" />
    `
    : "";
  const projectDate = portfolio.settings.showProjectDates
    ? projectDateLabel(project, portfolio.settings.projectDateFormat) || "A PROJECT"
    : "A PROJECT";
  const linkButtonsAtTop = project.popupLinkButtonPosition === "top";
  const storyBlocks = linkButtonsAtTop ? project.proof.filter((block) => block.type !== "button") : project.proof;
  const topLinks = linkButtonsAtTop ? renderProjectLinks(project) : "";
  const proof = renderProofBlocks(storyBlocks, true, { autoplay: true, mute: true, controls: false })
    || "<p>A story still being written.</p>";

  return `
    <div class="modal-backdrop [position:fixed] [z-index:10] [inset:0] [display:grid] [place-items:center] [padding:24px] [background:#28231f88] [backdrop-filter:blur(3px)] max-[520px]:[align-items:end] max-[520px]:[padding:0]" data-action="close-modal">
      <article class="modal ${formPlaceholderClasses} ${formStyles.storyModalClasses}" role="dialog" aria-modal="true" aria-labelledby="public-project-title">
        ${cover}
        <button class="modal-close [width:31px] [height:31px] [position:absolute] [top:18px] [right:18px] [border:1px_solid_#eee8e2] [border-radius:50%] [background:white] [color:#766f67] [font-size:20px] [cursor:pointer]" data-action="close-modal" aria-label="Close">×</button>
        <div class="story-content [padding:30px]">
          <div class="${commonStyles.eyebrowClasses}">${escapeHtml(projectDate)}</div>
          <h2 id="public-project-title">${escapeHtml(project.title)}</h2>
          <p class="story-intro [.story-modal_&]:[margin-bottom:20px] [.story-modal_&]:[color:var(--muted)] [.story-modal_&]:[font-size:12px] [.story-modal_&]:[line-height:1.7] [.public-site_.story-modal_&]:[color:var(--muted)]">${escapeHtml(project.description)}</p>
          ${topLinks}
          <div class="${publicStyles.storyBodyClasses}">${proof}</div>
        </div>
      </article>
    </div>
  `;
}

// render one text, image, heading, or video block.
function renderProof(
  block: ProofBlock,
  showButton = true,
  playerOptions?: { autoplay?: boolean; mute?: boolean; controls?: boolean; loop?: boolean },
): string {
  if (block.type === "button") {
    if (!showButton || !block.value || !isWebUrl(block.url ?? "")) return "";
    return renderProjectLinkButton(block);
  }
  if (block.type === "heading") {
    return `<h3>${escapeHtml(block.value)}</h3>`;
  }

  if (block.type === "paragraph") {
    return `<p>${escapeHtml(block.value)}</p>`;
  }

  if (block.type === "image") {
    const height = block.imageHeight ?? 320;
    const fit = block.imageFit ?? "contain";
    const positionX = block.imagePositionX ?? 50;
    const positionY = block.imagePositionY ?? 50;

    return `
      <img class="story-image [width:100%] [max-width:100%] [max-height:none] [display:block] [margin:14px_0] [border-radius:7px] [.story-modal_&]:[border-radius:var(--radius)]" src="${escapeHtml(block.value)}" alt="" loading="lazy" style="width:100%;height:${fit === "cover" ? `${height}px` : "auto"};object-fit:${fit};object-position:${positionX}% ${positionY}%" />
    `;
  }

  if (block.type === "spotify") {
    const spotifyUrl = spotifyEmbedUrl(block.value);
    return spotifyUrl
      ? `<iframe class="spotify-embed [width:100%] [min-height:152px] [display:block] [border:0] [border-radius:8px]" src="${spotifyUrl}" title="Spotify player" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`
      : `<p class="invalid-media [color:#aa514a] [font-size:10px]">This Spotify link could not be displayed.</p>`;
  }
  const url = block.type === "youtube-playlist"
    ? youtubePlaylistEmbedUrl(block.value)
    : playerOptions
      ? youtubePlayerUrl(block.value, playerOptions)
      : youtubeEmbedUrl(block.value);
  if (!url) {
    return `<p class="invalid-media [color:#aa514a] [font-size:10px]">This video link could not be displayed.</p>`;
  }
  const permissions = playerOptions?.controls === false
    ? "autoplay; encrypted-media"
    : "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  const fullscreen = playerOptions?.controls === false ? "" : "allowfullscreen";

  return `
    <iframe class="youtube-embed [width:100%] [aspect-ratio:16_/_9] [display:block] [border:0] [border-radius:8px] [background:#e9e5e0]" src="${url}" title="Project video" loading="${playerOptions?.autoplay ? "eager" : "lazy"}" allow="${permissions}" referrerpolicy="strict-origin-when-cross-origin" ${fullscreen}></iframe>
  `;
}

// open and close project dialogs from gallery clicks
export function bindPublicProjects(app: HTMLElement, getPortfolio: () => Portfolio): void {
  app.addEventListener("pointerover", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const card = target.closest<HTMLElement>("[data-project-card][data-hover-video]");
    if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
    const cover = card.querySelector<HTMLElement>(".public-gallery-cover");
    const src = card.dataset.hoverVideo;
    if (!cover || !src || cover.querySelector("iframe")) return;
    const frame = document.createElement("iframe");
    frame.className = "project-hover-video";
    frame.src = src;
    frame.title = "Project video preview";
    frame.allow = "autoplay; encrypted-media";
    frame.setAttribute("aria-hidden", "true");
    cover.prepend(frame);
  });
  app.addEventListener("pointerout", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const card = target.closest<HTMLElement>("[data-project-card][data-hover-video]");
    if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
    card.querySelector(".project-hover-video")?.remove();
  });
  app.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const close = target.closest<HTMLElement>('[data-action="close-modal"]');
    if (close && (!close.classList.contains("modal-backdrop") || target === close)) {
      app.querySelector("#public-modal")?.replaceChildren();
      return;
    }

    const card = target.closest<HTMLElement>('[data-action="read-project"]');
    if (!card) return;

    const portfolio = getPortfolio();
    const project = portfolio.projects.find((item) => item.id === card.dataset.id);
    if (project) {
      app.querySelector<HTMLDivElement>("#public-modal")!.innerHTML = renderProjectModal(project, portfolio);
    }
  });
}
