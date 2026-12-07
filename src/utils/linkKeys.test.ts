import { linkKeys } from "./linkKeys.js";

describe("linkKeys", () => {
  it("uses the href, numbering repeats", () => {
    expect(linkKeys(["/", "/a", "/", "/"])).toEqual(["/", "/a", "/#2", "/#3"]);
  });

  it("keeps a link's key when others are added before it", () => {
    expect(linkKeys(["/journal"])[0]).toBe(linkKeys(["/", "/journal"])[1]);
  });

  it("never repeats a key, even when a numbered key is also a real href", () => {
    const keys = linkKeys(["/", "/", "/#2", "/", "/#2"]);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.slice(0, 3)).toEqual(["/", "/#3", "/#2"]);
  });
});
