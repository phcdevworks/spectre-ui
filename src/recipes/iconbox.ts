import { cx } from "../internal/cx";
import { resolveOption } from "../internal/resolve-option";

const ICONBOX_VARIANTS = {
  primary: true,
  /** `component.iconBox.bgBrand` / `iconBrand` (`spectre-tokens` 4.20.0). */
  brand: true,
  secondary: true,
  success: true,
  warning: true,
  danger: true,
  info: true,
  neutral: true,
  ghost: true,
  accent: true,
  cta: true,
  outline: true,
} as const;

const ICONBOX_SIZES = {
  xs: true,
  sm: true,
  md: true,
  lg: true,
} as const;

const ICONBOX_ICON_SIZES = {
  xs: true,
  sm: true,
  md: true,
  lg: true,
  xl: true,
  "2xl": true,
  "3xl": true,
} as const;

export type IconBoxVariant = keyof typeof ICONBOX_VARIANTS;
export type IconBoxSize = keyof typeof ICONBOX_SIZES;
export type IconBoxIconSize = keyof typeof ICONBOX_ICON_SIZES;

export interface IconBoxRecipeOptions {
  variant?: IconBoxVariant;
  size?: IconBoxSize;
  /**
   * Sizes the projected glyph from the `--sp-icon-*` scale (`xs` 12px to
   * `3xl` 48px). Omission keeps the glyph at 1em of the box's font size.
   */
  iconSize?: IconBoxIconSize;
  disabled?: boolean;
  loading?: boolean;
  interactive?: boolean;
  hovered?: boolean;
  focused?: boolean;
  active?: boolean;
  pill?: boolean;
  fullWidth?: boolean;
}

export function getIconBoxClasses(opts: IconBoxRecipeOptions = {}): string {
  const {
    variant: variantInput,
    size: sizeInput,
    iconSize: iconSizeInput,
    disabled = false,
    loading = false,
    interactive = false,
    hovered = false,
    focused = false,
    active = false,
    pill = false,
    fullWidth = false,
  } = opts;

  const variant = resolveOption({
    name: "icon box variant",
    value: variantInput,
    allowed: ICONBOX_VARIANTS,
    fallback: "primary",
  });
  const size = resolveOption({
    name: "icon box size",
    value: sizeInput,
    allowed: ICONBOX_SIZES,
    fallback: "md",
  });

  const iconSize =
    iconSizeInput === undefined
      ? undefined
      : resolveOption({
          name: "icon box icon size",
          value: iconSizeInput,
          allowed: ICONBOX_ICON_SIZES,
          fallback: "md",
        });

  const variantMap: Record<IconBoxVariant, string> = {
    primary: "sp-iconbox--primary",
    brand: "sp-iconbox--brand",
    secondary: "sp-iconbox--secondary",
    success: "sp-iconbox--success",
    warning: "sp-iconbox--warning",
    danger: "sp-iconbox--danger",
    info: "sp-iconbox--info",
    neutral: "sp-iconbox--neutral",
    ghost: "sp-iconbox--ghost",
    accent: "sp-iconbox--accent",
    cta: "sp-iconbox--cta",
    outline: "sp-iconbox--outline",
  };
  const variantClass = variantMap[variant];

  const sizeMap: Record<IconBoxSize, string> = {
    xs: "sp-iconbox--xs",
    sm: "sp-iconbox--sm",
    md: "sp-iconbox--md",
    lg: "sp-iconbox--lg",
  };
  const sizeClass = sizeMap[size];

  return cx(
    "sp-iconbox",
    variantClass,
    sizeClass,
    iconSize && `sp-iconbox--icon-${iconSize}`,
    disabled && "sp-iconbox--disabled",
    loading && "sp-iconbox--loading",
    interactive && "sp-iconbox--interactive",
    hovered && "sp-iconbox--hover is-hover",
    focused && "sp-iconbox--focus is-focus",
    active && "sp-iconbox--active is-active",
    pill && "sp-iconbox--pill",
    fullWidth && "sp-iconbox--full"
  );
}
