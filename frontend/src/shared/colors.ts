export type MonochromePalette = {
  surface: string;
  text: string;
  muted: string;
  accent: string;
  button: string;
  buttonText: string;
};

// read a hex color as red, green, and blue values
function parseHex(color: string): [number, number, number] {
  const match = /^#?([\da-f]{6})$/i.exec(color);
  if (!match) return [248, 246, 243];
  const value = match[1]!;
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

// blend a color toward white or black
function mix(rgb: [number, number, number], target: number, amount: number): string {
  return `#${rgb.map((channel) => Math.round(channel * (1 - amount) + target * amount)
    .toString(16).padStart(2, "0")).join("")}`;
}

// estimate how bright a color appears
function luminance(rgb: [number, number, number]): number {
  const linear = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
}

// pick readable monochrome colors for a background
export function monochromePalette(background: string): MonochromePalette {
  const rgb = parseHex(background);
  const backgroundLuminance = luminance(rgb);
  const lightContrast = 1.05 / (backgroundLuminance + 0.05);
  const darkContrast = (backgroundLuminance + 0.05) / (luminance([41, 39, 34]) + 0.05);

  if (lightContrast > darkContrast) {
    return {
      surface: mix(rgb, 255, 0.12),
      text: "#f7f5ef",
      muted: "#c5c1b8",
      accent: "#e3d2b6",
      button: "#f7f5ef",
      buttonText: "#242321",
    };
  }
  return {
    surface: mix(rgb, 255, 0.72),
    text: "#292722",
    muted: "#746f66",
    accent: "#925b49",
    button: "#302d29",
    buttonText: "#ffffff",
  };
}
