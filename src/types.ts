import type { AnchorHTMLAttributes, ElementType } from "react";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
};

export type LinkComponent = ElementType<LinkProps>;
