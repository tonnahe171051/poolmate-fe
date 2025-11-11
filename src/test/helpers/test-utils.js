import React from "react";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Optional router import - fallback to div if not available
let BrowserRouter, MemoryRouter;
try {
  const routerModule = require("react-router-dom");
  BrowserRouter = routerModule.BrowserRouter;
  MemoryRouter = routerModule.MemoryRouter;
} catch (error) {
  // Fallback components if react-router-dom is not available
  BrowserRouter = ({ children }) => React.createElement('div', { 'data-testid': 'mock-router' }, children);
  MemoryRouter = ({ children }) => React.createElement('div', { 'data-testid': 'mock-memory-router' }, children);
}

/**
 * Render component với tất cả providers cần thiết
 *
 * @param {React.Element} ui - Component cần test
 * @param {Object} options - Render options
 * @param {Object} options.queryClient - Custom QueryClient (optional)
 * @param {string} options.initialRoute - Initial route cho MemoryRouter
 * @param {boolean} options.useMemoryRouter - Dùng MemoryRouter thay vì BrowserRouter
 * @returns {Object} - Render result + queryClient
 */
export function renderWithProviders(
  ui,
  {
    queryClient = createTestQueryClient(),
    initialRoute = "/",
    useMemoryRouter = false,
    ...renderOptions
  } = {}
) {
  const Router = useMemoryRouter ? MemoryRouter : BrowserRouter;
  const routerProps = useMemoryRouter ? { initialEntries: [initialRoute] } : {};

  function Wrapper({ children }) {
    return (
      <QueryClientProvider client={queryClient}>
        <Router {...routerProps}>{children}</Router>
      </QueryClientProvider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient,
  };
}

/**
 * Tạo QueryClient cho testing với config tối ưu
 *
 * - Tắt retry để test fail nhanh
 * - Tắt cache để mỗi test độc lập
 */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // Không retry khi fail
        cacheTime: 0, // Không cache
        staleTime: 0, // Data luôn stale
        refetchOnWindowFocus: false, // Không refetch khi focus window
      },
      mutations: {
        retry: false,
      },
    },
    logger: {
      log: console.log,
      warn: console.warn,
      error: () => {}, // Suppress error logs trong tests
    },
  });
}

// Re-export tất cả từ @testing-library/react
export * from "@testing-library/react";
