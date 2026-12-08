import { Link as TodaeLink, type LinkRenderProps, type LinkRootProps } from "@tounsoo/todae";

export type { LinkRenderProps };

export type LinkProps = LinkRootProps & {
  external?: boolean;
};

function mergeExternalRel(rel: string | undefined): string {
  const tokens = (rel ?? "")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  const lower = tokens.map((part) => part.toLowerCase());
  if (!lower.includes("noopener")) {
    tokens.push("noopener");
  }
  if (!lower.includes("noreferrer")) {
    tokens.push("noreferrer");
  }
  return tokens.join(" ");
}

export function Link({ external = false, target, rel, className, ...props }: LinkProps) {
  const rootClassName = ["giwa-link", className].filter(Boolean).join(" ");
  const resolvedTarget = external ? (target ?? "_blank") : target;
  const resolvedRel = external ? mergeExternalRel(rel) : rel;

  return (
    <TodaeLink.Root
      {...props}
      className={rootClassName}
      target={resolvedTarget}
      rel={resolvedRel}
    />
  );
}
