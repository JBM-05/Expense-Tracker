import { initialsOf } from "@/features/settings/model/profile";

describe("initialsOf", () => {
  // The profile avatar shows the first letters of the first two names, ignoring extra spaces.
  it("takes the first letter of the first two names", () => {
    expect(initialsOf("Jamal M.")).toBe("JM");
    expect(initialsOf("  amira  ben ali ")).toBe("AB");
    expect(initialsOf("Amira")).toBe("A");
  });
});
