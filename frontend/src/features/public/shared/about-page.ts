import type { Settings } from "../../../domain/portfolio";

export function hasAboutContact(settings: Settings): boolean {
  return Boolean(settings.contactEmail || settings.contactPhone || settings.contactCity);
}

export function hasAboutHobbyContent(settings: Settings): boolean {
  if (!settings.showHobbyGalleryOnAboutPage) return false;
  if (settings.hobbiesDescription.trim()) return true;
  return settings.hobbies.some((hobby) =>
    (settings.showHobbyImages && (hobby.images.length > 0 || hobby.videos.length > 0))
    || (settings.aboutHobbyLayout !== "masonry" && (
      (settings.showHobbyNames && Boolean(hobby.name.trim()))
      || (settings.showHobbyDescriptions && Boolean(hobby.description.trim()))
    )),
  );
}

export function hasAboutPage(settings: Settings): boolean {
  return Boolean(settings.aboutPageText.trim())
    || (settings.showAboutPageSkills && settings.skillCatalog.length > 0)
    || (settings.showAboutPageLanguages && settings.languages.length > 0)
    || hasAboutHobbyContent(settings)
    || (settings.showSocialLinksOnAboutPage && settings.socialLinks.length > 0)
    || (settings.showResumeOnAboutPage && Boolean(settings.resumePdf))
    || (settings.showContactOnAboutPage && hasAboutContact(settings));
}
