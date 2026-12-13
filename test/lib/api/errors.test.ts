import { describeRequestError, isNetworkError } from "@/lib/api/errors";

describe("isNetworkError", () => {
  // Failed fetches and timeouts count as network errors; server errors and missing errors do not.
  it("recognises fetch failures and timeouts", () => {
    expect(isNetworkError({ status: "FETCH_ERROR", error: "Network request failed" })).toBe(true);
    expect(isNetworkError({ status: "TIMEOUT_ERROR", error: "Aborted" })).toBe(true);
    expect(isNetworkError({ status: 500, data: null })).toBe(false);
    expect(isNetworkError(undefined)).toBe(false);
  });
});

describe("describeRequestError", () => {
  // When the API sends an error in the agreed shape, the user sees the API's own message.
  it("prefers the API's own message when it matches the contract", () => {
    const error = { status: 400, data: { error: { code: "BUDGET_INVALID", message: "Budget must be positive." } } };
    expect(describeRequestError(error)).toBe("Budget must be positive.");
  });

  // Offline errors mention the connection and 401 errors say the details are incorrect, in plain words.
  it("explains offline and auth failures", () => {
    expect(describeRequestError({ status: "FETCH_ERROR", error: "x" })).toMatch(/connection/);
    expect(describeRequestError({ status: 401, data: "Unauthorized" })).toMatch(/incorrect/);
  });

  // Anything unexpected, such as an HTML error page or a thrown error, shows one generic message.
  it("falls back to a generic message", () => {
    expect(describeRequestError({ status: 500, data: "<html>" })).toBe("Something went wrong. Try again.");
    expect(describeRequestError({ message: "boom" })).toBe("Something went wrong. Try again.");
  });
});
