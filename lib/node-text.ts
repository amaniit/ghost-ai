import {
  SHAPE_DEFAULT_SIZES,
  type NodeShape,
  type ShapeSize,
} from "@/types/canvas";

/** Smallest label size, so text stays readable even on the smallest shapes. */
export const MIN_FONT_SIZE = 3;
export const MAX_FONT_SIZE = 72;

/** Pixels added or removed per press of the text size buttons (finer when text is small). */
export function getFontSizeStep(size: number) {
  return size < 12 ? 1 : 2;
}

interface ShapeTextLayout {
  /** Label font size as a fraction of the node's shorter side. */
  ratio: number;
  /** Space kept free of text, as fractions of the node's width and height. */
  insetX: number;
  insetTop: number;
  insetBottom: number;
}

/**
 * Where a shape's label may sit and how large it is relative to the shape.
 * Ratios are tuned so each shape's default size gives roughly 10px text;
 * the insets keep text inside the visible area of diamonds, hexagons and
 * cylinders.
 */
const SHAPE_TEXT_LAYOUT: Record<NodeShape, ShapeTextLayout> = {
  rectangle: { ratio: 0.125, insetX: 0.06, insetTop: 0.08, insetBottom: 0.08 },
  pill: { ratio: 0.155, insetX: 0.14, insetTop: 0.06, insetBottom: 0.06 },
  circle: { ratio: 0.105, insetX: 0.14, insetTop: 0.14, insetBottom: 0.14 },
  diamond: { ratio: 0.075, insetX: 0.24, insetTop: 0.24, insetBottom: 0.24 },
  hexagon: { ratio: 0.09, insetX: 0.14, insetTop: 0.1, insetBottom: 0.1 },
  cylinder: { ratio: 0.085, insetX: 0.08, insetTop: 0.26, insetBottom: 0.1 },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Automatic label size before the user's scale is applied. */
function getBaseFontSize(shape: NodeShape, width: number, height: number) {
  return Math.min(width, height) * SHAPE_TEXT_LAYOUT[shape].ratio;
}

function roundTo(value: number, decimals: number) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Label size for a shape: follows the shape's size, never below the readable minimum. */
export function getShapeFontSize(
  shape: NodeShape,
  width: number,
  height: number,
  scale = 1,
) {
  const size = getBaseFontSize(shape, width, height) * scale;
  return roundTo(clamp(size, MIN_FONT_SIZE, MAX_FONT_SIZE), 1);
}

/**
 * New font scale after pressing the smaller (-1) or larger (+1) button. Steps
 * the size actually shown, so every press visibly changes the text even when
 * the automatic size is sitting on the readable minimum.
 */
export function stepShapeFontScale(
  shape: NodeShape,
  width: number,
  height: number,
  scale: number,
  direction: 1 | -1,
) {
  const base = getBaseFontSize(shape, width, height);
  const current = getShapeFontSize(shape, width, height, scale);
  const target = clamp(
    current + direction * getFontSizeStep(current - (direction < 0 ? 1 : 0)),
    MIN_FONT_SIZE,
    MAX_FONT_SIZE,
  );
  return roundTo(target / base, 3);
}

export function clampFontSize(size: number) {
  return roundTo(clamp(size, MIN_FONT_SIZE, MAX_FONT_SIZE), 1);
}

/** Absolute-position insets (as percentages) of the label box inside a shape. */
export function getShapeTextInsets(shape: NodeShape) {
  const { insetX, insetTop, insetBottom } = SHAPE_TEXT_LAYOUT[shape];
  return {
    left: `${insetX * 100}%`,
    right: `${insetX * 100}%`,
    top: `${insetTop * 100}%`,
    bottom: `${insetBottom * 100}%`,
  };
}

/**
 * Smallest size a shape can be resized to: the size at which its label hits
 * the minimum font size, in the shape's default proportions. Below this the
 * label could not shrink any further.
 */
export function getShapeMinSize(shape: NodeShape): ShapeSize {
  const { ratio } = SHAPE_TEXT_LAYOUT[shape];
  const { width, height } = SHAPE_DEFAULT_SIZES[shape];
  const shortSide = Math.ceil(MIN_FONT_SIZE / ratio);
  const scale = shortSide / Math.min(width, height);
  return {
    width: Math.ceil(width * scale),
    height: Math.ceil(height * scale),
  };
}
