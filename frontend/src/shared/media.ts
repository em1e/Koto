const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1800;

// resize uploaded image before storing it in the portfolio
export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
  if (file.size > MAX_FILE_BYTES) throw new Error("Images must be smaller than 15 MB.");

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not prepare the image.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const toBlob = (type: string, quality: number): Promise<Blob> => new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("This image could not be processed."));
      }, type, quality);
    });
    const webpBlob = await toBlob("image/webp", 0.78);
    const blob = webpBlob.type === "image/webp" ? webpBlob : await toBlob("image/jpeg", 0.82);
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("This image could not be read."));
      }, { once: true });
      reader.addEventListener("error", () => reject(new Error("This image could not be read.")), { once: true });
      reader.readAsDataURL(blob);
    });
  } finally {
    bitmap.close();
  }
}

// convert YouTube links into embed URLs
export function youtubeEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.replace(/^www\./, "");
    let videoId = "";
    if (host === "youtu.be") videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
    else if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname === "/watch") videoId = url.searchParams.get("v") ?? "";
      else if (url.pathname.startsWith("/embed/") || url.pathname.startsWith("/shorts/")) videoId = url.pathname.split("/")[2] ?? "";
    }
    return /^[\w-]{11}$/.test(videoId) ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

export function youtubePlayerUrl(
  value: string,
  options: { autoplay?: boolean; mute?: boolean; controls?: boolean; loop?: boolean } = {},
): string | null {
  const embedUrl = youtubeEmbedUrl(value);
  if (!embedUrl) return null;

  const playerUrl = new URL(embedUrl);
  const videoId = playerUrl.pathname.split("/").pop() ?? "";
  playerUrl.searchParams.set("controls", options.controls === false ? "0" : "1");
  playerUrl.searchParams.set("playsinline", "1");
  playerUrl.searchParams.set("rel", "0");
  if (options.autoplay) playerUrl.searchParams.set("autoplay", "1");
  if (options.mute) playerUrl.searchParams.set("mute", "1");
  if (options.loop) {
    playerUrl.searchParams.set("loop", "1");
    playerUrl.searchParams.set("playlist", videoId);
  }
  return playerUrl.toString();
}

export function youtubePlaylistEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const host = url.hostname.replace(/^www\./, "");
    const playlistId = host === "youtube.com" || host === "m.youtube.com"
      ? url.searchParams.get("list") ?? ""
      : "";
    return /^[\w-]+$/.test(playlistId)
      ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}`
      : null;
  } catch {
    return null;
  }
}

export function spotifyEmbedUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.hostname.replace(/^www\./, "") !== "open.spotify.com") return null;
    const [, type, id] = url.pathname.split("/");
    if (!["album", "artist", "episode", "playlist", "show", "track"].includes(type ?? "") || !/^[A-Za-z0-9]+$/.test(id ?? "")) {
      return null;
    }
    return `https://open.spotify.com/embed/${type}/${id}`;
  } catch {
    return null;
  }
}
