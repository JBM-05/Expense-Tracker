import { describeRequestError, isNetworkError } from "./errors";

describe("isNetworkError", () => {
  it("recognises fetch failures and timeouts", () => {
    expect(isNetworkError({ status: "FETCH_ERROR", error: "Network request failed" })).toBe(true);
    expect(isNetworkError({ status: "TIMEOUT_ERROR", error: "Aborted" })).toBe(true);
    expect(isNetworkError({ status: 500, data: null })).toBe(false);
    expect(isNetworkError(undefined)).toBe(false);
  });
});

describe("describeRequestError", () => {
  it("prefers the API's own message when it matches the contract", () => {
    const error = { status: 400, data: { error: { code: "BUDGET_INVALID", message: "Budget must be positive." } } };
    expect(describeRequestError(error)).toBe("Budget must be positive.");
  });

  it("explains offline and auth failures", () => {
    expect(describeRequestError({ status: "FETCH_ERROR", error: "x" })).toMatch(/connection/);
    expect(describeRequestError({ status: 401, data: "Unauthorized" })).toMatch(/incorrect/);
  });

  it("falls back to a generic message", () => {
    expect(describeRequestError({ status: 500, data: "<html>" })).toBe("Something went wrong. Try again.");
    expect(describeRequestError({ message: "boom" })).toBe("Something went wrong. Try again.");
  });
});
