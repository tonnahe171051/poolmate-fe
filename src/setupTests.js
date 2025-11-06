// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom";

// Polyfills for MSW (if needed)
import "./test/polyfills";

// Conditionally setup MSW server only if needed
// This helps avoid issues when MSW isn't required for simple tests
if (process.env.NODE_ENV === "test") {
  try {
    const { server } = require("./test/mocks/server");

    // Establish API mocking before all tests.
    beforeAll(() => {
      server.listen({
        onUnhandledRequest: "warn", // Warn nếu có request không được mock
      });
    });

    // Reset any request handlers that we may add during the tests,
    // so they don't affect other tests.
    afterEach(() => {
      server.resetHandlers();
    });

    // Clean up after the tests are finished.
    afterAll(() => {
      server.close();
    });
  } catch (error) {
    console.warn("MSW server setup failed:", error.message);
  }
}
