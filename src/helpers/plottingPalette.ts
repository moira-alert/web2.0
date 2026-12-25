import type { ValidationInfo } from "@skbkontur/react-ui-validations";

const HEX_COLOR_PATTERN = /^#?(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const DEFAULT_PALETTE = [
    "#89da59",
    "#90afc5",
    "#375e97",
    "#ffbb00",
    "#5bc8ac",
    "#4cb5f5",
    "#6ab187",
    "#ec96a4",
    "#f0810f",
    "#f9a603",
    "#a1be95",
    "#e2dfa2",
    "#ebdf00",
    "#5b7065",
    "#eb8a3e",
    "#217ca3",
];

export const getNextPaletteColor = (palette: string[]): string => {
    return DEFAULT_PALETTE[palette.length % DEFAULT_PALETTE.length];
};

export const isValidPaletteColor = (color: string): boolean => HEX_COLOR_PATTERN.test(color.trim());

export const validatePaletteColor = (color: string): ValidationInfo | null => {
    if (!isValidPaletteColor(color)) {
        return {
            message: "Enter a hex color, e.g. #89da59",
            type: "submit",
        };
    }

    return null;
};

export const normalizePaletteColor = (color: string): string => {
    const trimmedColor = color.trim();
    if (!isValidPaletteColor(trimmedColor)) {
        return trimmedColor;
    }

    return trimmedColor.replace(/^#/, "");
};

export const getPaletteColorPreview = (color: string): string => {
    const trimmedColor = color.trim();
    if (!HEX_COLOR_PATTERN.test(trimmedColor)) {
        return "transparent";
    }

    return `#${trimmedColor.replace(/^#/, "")}`;
};
