import { cn } from "./cn.js";

describe("cn", () => {
  it("joins class values like clsx", () => {
    expect(cn("a", false, undefined, null, ["b", { c: true, d: false }])).toBe(
      "a b c"
    );
  });

  it("lets a later utility replace a conflicting earlier one", () => {
    expect(cn("px-6 py-3", "px-4")).toBe("py-3 px-4");
    expect(cn("p-5", "p-0")).toBe("p-0");
    expect(cn("rounded-md", "rounded-full")).toBe("rounded-full");
  });

  it("only replaces the same breakpoint", () => {
    expect(cn("p-5 sm:p-6", "p-0")).toBe("sm:p-6 p-0");
    expect(cn("p-5 sm:p-6", "p-0 sm:p-0")).toBe("p-0 sm:p-0");
  });

  it("treats arcana colours as colours, with or without an opacity modifier", () => {
    expect(cn("text-arcana-mist/80", "text-arcana-accent")).toBe(
      "text-arcana-accent"
    );
    expect(cn("bg-arcana-ink/80", "bg-arcana-accent/5")).toBe(
      "bg-arcana-accent/5"
    );
    expect(cn("border-arcana-accent/15", "border-arcana-accent/25")).toBe(
      "border-arcana-accent/25"
    );
    expect(cn("ring-arcana-accent", "ring-arcana-accent/60")).toBe(
      "ring-arcana-accent/60"
    );
    expect(cn("text-arcana-mist", "text-arcana-muted")).toBe(
      "text-arcana-muted"
    );
    expect(cn("border-arcana-accent/40", "border-arcana-danger/40")).toBe(
      "border-arcana-danger/40"
    );
  });

  it("keeps a text size and an arcana text colour together", () => {
    expect(cn("text-xs text-arcana-accent", "text-sm")).toBe(
      "text-arcana-accent text-sm"
    );
    expect(cn("text-sm text-arcana-parchment", "text-arcana-mist")).toBe(
      "text-sm text-arcana-mist"
    );
  });

  it("keeps widths, offsets and colours of borders and rings apart", () => {
    expect(cn("border border-arcana-accent/40", "border-2")).toBe(
      "border-arcana-accent/40 border-2"
    );
    expect(cn("ring-offset-2 ring-offset-arcana-ink", "ring-offset-4")).toBe(
      "ring-offset-arcana-ink ring-offset-4"
    );
  });

  it("knows the theme animations", () => {
    expect(cn("animate-spin", "animate-pulse-glow")).toBe("animate-pulse-glow");
    expect(cn("animate-card-enter", "animate-float-down")).toBe(
      "animate-float-down"
    );
    expect(cn("animate-dialog-enter", "animate-none")).toBe("animate-none");
    expect(cn("animate-card-enter", "animate-none")).toBe("animate-none");
  });

  it("keeps font family and font weight apart", () => {
    expect(cn("font-sans font-medium", "font-serif")).toBe(
      "font-medium font-serif"
    );
    expect(cn("font-serif", "font-light")).toBe("font-serif font-light");
  });
});
