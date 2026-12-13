import { sliceAngles } from "@/features/reports/components/donut-chart";

describe("sliceAngles", () => {
  // Each category gets a slice of the ring sized by its share, with small gaps between slices and
  // the first starting at 12 o'clock; categories with nothing spent get no slice.
  it("splits the ring by value with small gaps, starting at 12 o'clock", () => {
    const slices = sliceAngles([
      { key: "food", value: 3, color: "#0D9488" },
      { key: "fun", value: 1, color: "#DB2777" },
      { key: "bills", value: 0, color: "#0284C7" },
    ]);
    expect(slices.map((slice) => slice.segment.key)).toEqual(["food", "fun"]);
    expect(slices[0]).toMatchObject({ start: 1.25, sweep: 267.5 });
    expect(slices[1]).toMatchObject({ start: 271.25, sweep: 87.5 });
  });

  // With a single category the ring is drawn closed, with no gap.
  it("draws one category as a full ring with no gap", () => {
    expect(sliceAngles([{ key: "food", value: 5, color: "#0D9488" }])).toEqual([
      { segment: { key: "food", value: 5, color: "#0D9488" }, start: 0, sweep: 360 },
    ]);
  });
});
