import React from "react";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/**
 * Render component với QueryClient provider (không có Router)
 * Dùng cho tests đơn giản không cần routing
 */
export function renderWithQueryClient(ui, options = {}) {
  const queryClient = createTestQueryClient();

  function Wrapper({ children }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...options }),
    queryClient,
  };
}

/**
 * Render component đơn giản (chỉ có React Testing Library)
 * Dùng cho unit tests cơ bản
 */
export function simpleRender(ui, options = {}) {
  return render(ui, options);
}

/**
 * Tạo QueryClient cho testing với config tối ưu
 */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
        staleTime: 0,
        refetchOnWindowFocus: false,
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

// Re-export testing library
export * from "@testing-library/react";
