import { initialsOf } from "./profile";

describe("initialsOf", () => {
  it("takes the first letter of the first two names", () => {
    expect(initialsOf("Jamal M.")).toBe("JM");
    expect(initialsOf("  amira  ben ali ")).toBe("AB");
    expect(initialsOf("Amira")).toBe("A");
  });
});
