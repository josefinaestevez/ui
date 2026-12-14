import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, useId, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "../utils/cn.js";
import { isPresent } from "../utils/isPresent.js";

const cardStyles = cva("rounded-xl border p-5 sm:p-6", {
  variants: {
    variant: {
      default: "border-accent/15 bg-surface/80",
      muted: "border-accent/10 bg-surface/40",
      accent: "border-accent/25 bg-accent/5",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

/**
 * Card surface classes, e.g. for a link card. A `className` passed here is merged with
 * tailwind-merge, so it replaces conflicting base classes: `cardVariants({ className: "p-0" })`.
 */
export function cardVariants(props?: Parameters<typeof cardStyles>[0]) {
  return cn(cardStyles(props));
}

const headingTags = { 2: "h2", 3: "h3", 4: "h4", 5: "h5", 6: "h6" } as const;

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title">, VariantProps<typeof cardVariants> {
  /** Element to render. `section` and `article` with a `title` are labelled by it. */
  as?: "div" | "section" | "article" | "li";
  /** Small uppercase label above the title, e.g. a category or date. */
  eyebrow?: ReactNode;
  /** Rendered as a heading (`headingLevel`, default h3). */
  title?: ReactNode;
  headingLevel?: keyof typeof headingTags;
}

/** The bordered surface both apps use for content blocks. Renders in Server Components. */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as = "div", variant, eyebrow, title, headingLevel = 3, className, children, ...props },
  ref
) {
  const titleId = useId();
  const Tag = as as ElementType;
  const Heading = headingTags[headingLevel];
  const hasTitle = isPresent(title);
  // Label landmarks by their title, unless the caller already named them.
  const labelled =
    hasTitle &&
    (as === "section" || as === "article") &&
    props["aria-label"] === undefined &&
    props["aria-labelledby"] === undefined;
  return (
    <Tag
      aria-labelledby={labelled ? titleId : undefined}
      {...props}
      ref={ref}
      className={cardVariants({ variant, className })}
    >
      {isPresent(eyebrow) && <p className="mb-2 arcana-eyebrow">{eyebrow}</p>}
      {hasTitle && (
        <Heading id={titleId} className="mb-2 font-display text-xl text-text">
          {title}
        </Heading>
      )}
      {children}
    </Tag>
  );
});
