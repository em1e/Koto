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
  return Boolean(settings.showAboutPageIntroduction && settings.aboutPageText.trim())
    || Boolean(settings.aboutPageQuote.trim())
    || (settings.showAboutImageOnAboutPage && Boolean(settings.profilePicture))
    || (settings.showAboutPageSkills && settings.skillCatalog.some((skill) => {
      const section = settings.skillSections.find((item) => item.id === skill.sectionId);
      return !section || section.showOnAboutPage;
    }))
    || (settings.showAboutPageLanguages && settings.languages.length > 0)
    || hasAboutHobbyContent(settings)
    || (settings.showSocialLinksOnAboutPage && settings.socialLinks.length > 0)
    || (settings.showResumeOnAboutPage && Boolean(settings.resumePdf))
    || (settings.showContactOnAboutPage && hasAboutContact(settings));
}
