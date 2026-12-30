import { describe, expect, it } from "vitest";
import { cleanPhotos, MAX_PHOTOS, moveItem } from "./rules";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

describe("submitted photos", () => {
  it("keeps order and trims alt text", () => {
    const list = [{ path: `${id(1)}/${id(3)}.jpg`, alt: " Kitchen " }, { path: `${id(1)}/${id(2)}.jpg` }];
    expect(cleanPhotos(list)).toEqual([
      { path: `${id(1)}/${id(3)}.jpg`, alt: "Kitchen" },
      { path: `${id(1)}/${id(2)}.jpg`, alt: "" },
    ]);
  });
  it("drops anything that isn't one of our own uploads, and repeats", () => {
    const ok = { path: `${id(1)}/${id(2)}.jpg`, alt: "" };
    expect(cleanPhotos([ok, ok, { path: "../../secret.jpg" }, { path: "https://x.test/a.jpg" }, null, 3])).toEqual([ok]);
    expect(cleanPhotos("no")).toEqual([]);
  });
  it("caps the number", () => {
    expect(cleanPhotos(Array.from({ length: 40 }, (_, i) => ({ path: `${id(1)}/${id(i)}.jpg` })))).toHaveLength(MAX_PHOTOS);
  });
  it("moves a photo without losing any", () => {
    expect(moveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveItem(["a", "b"], 0, -1)).toEqual(["a", "b"]);
  });
});
