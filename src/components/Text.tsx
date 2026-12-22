import { Text as TodaeText, type TextAs, type TextRootProps } from "@tounsoo/todae";

declare module "@tounsoo/todae" {
  interface TextVariants {
    display: true;
    headline: true;
    title: true;
    body: true;
    caption: true;
  }
}

export type TextRole = "display" | "headline" | "title" | "body" | "label" | "caption";

const DEFAULT_TAG_BY_ROLE: Readonly<Record<TextRole, TextAs>> = {
  display: "h1",
  headline: "h2",
  title: "h3",
  body: "p",
  label: "span",
  caption: "span",
};

const ROLE_CLASS_BY_ROLE: Readonly<Partial<Record<TextRole, string>>> = {
  display: "giwa-text--display",
  headline: "giwa-text--headline",
  title: "giwa-text--title",
  body: "giwa-text--body",
  caption: "giwa-text--caption",
};

export type TextProps = Omit<TextRootProps, "variant"> & {
  textRole?: TextRole;
  variant?: never;
};

export function Text({ textRole = "body", as, className, ref, weight, ...props }: TextProps) {
  const resolvedAs = as ?? DEFAULT_TAG_BY_ROLE[textRole];
  const roleClass = ROLE_CLASS_BY_ROLE[textRole];
  const mergedClassName = [roleClass, className].filter(Boolean).join(" ") || undefined;

  return (
    <TodaeText.Root
      ref={ref}
      as={resolvedAs}
      variant={textRole}
      weight={weight}
      data-giwa-weight-override={weight ? "true" : undefined}
      className={mergedClassName}
      {...props}
    />
  );
}
