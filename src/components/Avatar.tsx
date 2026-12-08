import { Avatar as TodaeAvatar, type AvatarRootProps, type AvatarTone } from "@tounsoo/todae";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasSlotContent } from "./slots";

export type { AvatarTone };

export type AvatarProps = Omit<AvatarRootProps, "children"> & {
  src?: string;
  srcSet?: string;
  sizes?: string;
  crossOrigin?: ComponentPropsWithRef<"img">["crossOrigin"];
  referrerPolicy?: ComponentPropsWithRef<"img">["referrerPolicy"];
  loading?: ComponentPropsWithRef<"img">["loading"];
  onImageLoad?: ComponentPropsWithRef<"img">["onLoad"];
  onImageError?: ComponentPropsWithRef<"img">["onError"];
  fallback?: ReactNode;
  children?: never;
};

function deriveInitials(label: string): string {
  const tokens = label.trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return "";
  if (tokens.length === 1) {
    return Array.from(tokens[0] ?? "")
      .slice(0, 2)
      .join("")
      .toUpperCase();
  }
  const first = Array.from(tokens[0] ?? "")[0] ?? "";
  const last = Array.from(tokens[tokens.length - 1] ?? "")[0] ?? "";
  return `${first}${last}`.toUpperCase();
}

export function Avatar({
  src,
  srcSet,
  sizes,
  crossOrigin,
  referrerPolicy,
  loading,
  onImageLoad,
  onImageError,
  fallback,
  label,
  tone = "neutral",
  className,
  children: _children,
  ...rest
}: AvatarProps) {
  const rootClassName = ["giwa-avatar", className].filter(Boolean).join(" ");
  const hasImage = Boolean(src || srcSet);
  const normalizedLabel = label !== undefined && label.trim().length > 0 ? label : undefined;
  const resolvedFallback = hasSlotContent(fallback)
    ? fallback
    : normalizedLabel !== undefined
      ? deriveInitials(normalizedLabel)
      : null;

  return (
    <TodaeAvatar.Root label={normalizedLabel} tone={tone} className={rootClassName} {...rest}>
      {hasImage ? (
        <TodaeAvatar.Image
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          crossOrigin={crossOrigin}
          referrerPolicy={referrerPolicy}
          loading={loading}
          onLoad={onImageLoad}
          onError={onImageError}
        />
      ) : null}
      {hasSlotContent(resolvedFallback) ? (
        <TodaeAvatar.Fallback>{resolvedFallback}</TodaeAvatar.Fallback>
      ) : null}
    </TodaeAvatar.Root>
  );
}
