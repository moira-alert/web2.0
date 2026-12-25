import type { FC } from "react";
import { useEffect } from "react";
import { Button, Input } from "@skbkontur/react-ui";
import { ValidationWrapperV1, tooltip } from "@skbkontur/react-ui-validations";
import { IconPlusRegular16 } from "@skbkontur/icons/IconPlusRegular16";
import { IconTrashCanRegular16 } from "@skbkontur/icons/IconTrashCanRegular16";
import { v4 as uuidv4 } from "uuid";
import classNames from "classnames/bind";
import HelpTooltip from "../../../HelpTooltip/HelpTooltip";
import { useIds } from "../../../../hooks/useIds";
import {
    getNextPaletteColor,
    getPaletteColorPreview,
    normalizePaletteColor,
    validatePaletteColor,
} from "../../../../helpers/plottingPalette";
import styles from "./PlottingPaletteEditor.module.less";

const cn = classNames.bind(styles);

type PlottingPaletteEditorProps = {
    palette: string[];
    onChange: (palette: string[]) => void;
};

const PlottingPaletteEditor: FC<PlottingPaletteEditorProps> = ({ palette, onChange }) => {
    const [ids, setIds] = useIds(palette.length);

    useEffect(() => {
        setIds((prevIds) => {
            if (prevIds.length === palette.length) {
                return prevIds;
            }

            if (prevIds.length > palette.length) {
                return prevIds.slice(0, palette.length);
            }

            return [
                ...prevIds,
                ...Array.from({ length: palette.length - prevIds.length }, () => uuidv4()),
            ];
        });
    }, [palette.length, setIds]);

    const handleColorChange = (index: number, value: string) => {
        onChange(palette.map((color, colorIndex) => (colorIndex === index ? value : color)));
    };

    const handleRemoveColor = (index: number) => {
        onChange([...palette.slice(0, index), ...palette.slice(index + 1)]);
        setIds((prevIds) => {
            const nextIds = [...prevIds];
            nextIds.splice(index, 1);
            return nextIds;
        });
    };

    const handleAddColor = () => {
        onChange([...palette, getNextPaletteColor(palette)]);
        setIds((prevIds) => [...prevIds, uuidv4()]);
    };

    return (
        <div className={cn("palette")}>
            <div className={cn("caption")}>
                Curve colors
                <HelpTooltip closeButton={false}>
                    Hex colors for plot curves in order. The palette repeats when there are more
                    series than colors. Leave empty to use the default palette.
                </HelpTooltip>
            </div>
            {palette.map((color, index) => (
                <div className={cn("row")} key={ids[index] ?? index}>
                    <span
                        className={cn("preview")}
                        style={{ backgroundColor: getPaletteColorPreview(color) }}
                    />
                    <div className={cn("input")}>
                        <ValidationWrapperV1
                            validationInfo={validatePaletteColor(color)}
                            renderMessage={tooltip("right middle")}
                        >
                            <Input
                                width="100%"
                                value={color}
                                placeholder="#89da59"
                                data-tid={`Palette color ${index + 1}`}
                                onValueChange={(value) => handleColorChange(index, value)}
                                onBlur={() =>
                                    handleColorChange(index, normalizePaletteColor(color))
                                }
                            />
                        </ValidationWrapperV1>
                    </div>
                    <Button
                        use="text"
                        icon={<IconTrashCanRegular16 />}
                        onClick={() => handleRemoveColor(index)}
                        data-tid={`Palette remove ${index + 1}`}
                    />
                </div>
            ))}
            <Button
                use="text"
                icon={<IconPlusRegular16 />}
                onClick={handleAddColor}
                data-tid="Palette add color"
            >
                Add color
            </Button>
        </div>
    );
};

export default PlottingPaletteEditor;
