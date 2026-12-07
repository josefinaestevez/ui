import { linkKeys } from "./linkKeys.js";

describe("linkKeys", () => {
  it("uses the href, numbering repeats", () => {
    expect(linkKeys(["/", "/a", "/", "/"])).toEqual(["/", "/a", "/#2", "/#3"]);
  });

  it("keeps a link's key when others are added before it", () => {
    expect(linkKeys(["/journal"])[0]).toBe(linkKeys(["/", "/journal"])[1]);
  });
});
