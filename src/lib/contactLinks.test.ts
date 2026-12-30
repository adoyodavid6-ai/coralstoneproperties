import { describe, expect, it } from "vitest";
import { telHref, whatsappHref } from "./contactLinks";

// 555 numbers below are format examples only, never shown on the site.
describe("contact links", () => {
  it("builds click-to-call and WhatsApp links from a written number", () => {
    expect(telHref("+254 700 555 000")).toBe("tel:+254700555000");
    const url = new URL(whatsappHref("+254 700 555 000", "2-bed flat & garden")!);
    expect(url.pathname).toBe("/254700555000");
    expect(url.searchParams.get("text")).toContain('"2-bed flat & garden"');
  });

  it("gives no link for an unconfirmed or placeholder number", () => {
    for (const v of [null, "", "[PHONE]", "+254"]) {
      expect(telHref(v)).toBeNull();
      expect(whatsappHref(v)).toBeNull();
    }
  });
});
