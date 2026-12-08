import type { PortfolioFont } from "../domain/portfolio";

// map saved font choices
export function portfolioFontFamily(font: PortfolioFont): string {
  switch (font) {
    case "serif":
      return '"Playfair Display", Georgia, serif';
    case "mono":
      return 'ui-monospace, SFMono-Regular, Menlo, monospace';
    case "comfortaa":
      return '"Comfortaa", "Trebuchet MS", sans-serif';
    case "courier-new":
      return '"Courier New", Courier, monospace';
    case "comic-sans-ms":
      return '"Comic Sans MS", "Comic Sans", cursive';
    case "amatic-sc":
      return '"Amatic SC", "Arial Narrow", sans-serif';
    case "sans":
      return '"DM Sans", Arial, sans-serif';
  }
}
