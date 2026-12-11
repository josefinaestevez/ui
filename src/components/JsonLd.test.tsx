import { render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { JsonLd, breadcrumbs, serializeJsonLd } from "./JsonLd.js";

describe("JsonLd", () => {
  it("renders an application/ld+json script with the data as JSON", () => {
    const data = { "@context": "https://schema.org", "@type": "WebSite", name: "Phase" };
    const { container } = render(<JsonLd data={data} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).not.toBeNull();
    expect(JSON.parse(script!.textContent!)).toEqual(data);
  });

  it("escapes < so a value can't close the script tag, and the JSON still parses to the same data", () => {
    const data = { name: "</script><script>alert(1)</script>", note: "<!-- a < b -->" };
    const html = renderToStaticMarkup(<JsonLd data={data} />);
    expect(html.match(/<\/script>/gi)).toHaveLength(1);
    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain("<!--");
    const json = html.replace(/^<script type="application\/ld\+json">/, "").replace(/<\/script>$/, "");
    expect(JSON.parse(json)).toEqual(data);
    expect(serializeJsonLd(data)).toBe(json);
  });

  it("renders on the server without client code", () => {
    expect(renderToStaticMarkup(<JsonLd data={[{ a: 1 }]} />)).toBe(
      '<script type="application/ld+json">[{"a":1}]</script>'
    );
  });
});

describe("breadcrumbs", () => {
  it("builds a schema.org BreadcrumbList with positions from 1", () => {
    expect(
      breadcrumbs([
        ["Home", "https://example.com/"],
        ["Journal", "https://example.com/journal"],
      ])
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
        { "@type": "ListItem", position: 2, name: "Journal", item: "https://example.com/journal" },
      ],
    });
  });

  it("rejects a relative URL", () => {
    expect(() => breadcrumbs([["Journal", "/journal"]])).toThrow(TypeError);
  });
});
