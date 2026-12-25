import {
    DEFAULT_PALETTE,
    getNextPaletteColor,
    getPaletteColorPreview,
    isValidPaletteColor,
    normalizePaletteColor,
    validatePaletteColor,
} from "./plottingPalette";

describe("plottingPalette helpers", () => {
    test("validates hex colors with optional hash and 3 or 6 digits", () => {
        expect(isValidPaletteColor("#89da59")).toBe(true);
        expect(isValidPaletteColor("89DA59")).toBe(true);
        expect(isValidPaletteColor("abc")).toBe(true);
        expect(isValidPaletteColor(" #abc ")).toBe(true);

        expect(isValidPaletteColor("red")).toBe(false);
        expect(isValidPaletteColor("")).toBe(false);
        expect(isValidPaletteColor("#12345")).toBe(false);
        expect(isValidPaletteColor("#gggggg")).toBe(false);
    });

    test("returns validation info for invalid colors", () => {
        expect(validatePaletteColor("#89da59")).toBeNull();
        expect(validatePaletteColor("invalid")).toEqual({
            message: "Enter a hex color, e.g. #89da59",
            type: "submit",
        });
    });

    test("builds css color preview", () => {
        expect(getPaletteColorPreview("89da59")).toBe("#89da59");
        expect(getPaletteColorPreview("#abc")).toBe("#abc");
        expect(getPaletteColorPreview("invalid")).toBe("transparent");
    });

    test("normalizes valid colors to the backend format", () => {
        expect(normalizePaletteColor(" #89da59 ")).toBe("89da59");
        expect(normalizePaletteColor("abc")).toBe("abc");
        expect(normalizePaletteColor(" #ABC ")).toBe("ABC");
        expect(normalizePaletteColor("invalid")).toBe("invalid");
    });

    test("returns next default palette color and wraps around", () => {
        expect(getNextPaletteColor([])).toBe(DEFAULT_PALETTE[0]);
        expect(getNextPaletteColor(["#ff0000"])).toBe(DEFAULT_PALETTE[1]);
        expect(getNextPaletteColor(DEFAULT_PALETTE)).toBe(DEFAULT_PALETTE[0]);
    });
});
