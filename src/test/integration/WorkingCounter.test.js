import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

// Super simple working component
const WorkingCounter = () => {
  const [count, setCount] = React.useState(0);

  return (
    <div>
      <p data-testid="count">Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>+</button>
      <button onClick={() => setCount(count - 1)}>-</button>
    </div>
  );
};

describe("Working Counter Test", () => {
  test("should increment count when + button is clicked", async () => {
    render(<WorkingCounter />);

    // Check initial state
    expect(screen.getByTestId("count")).toHaveTextContent("Count: 0");

    // Click + button
    fireEvent.click(screen.getByText("+"));

    // Check updated state
    await waitFor(() => {
      expect(screen.getByTestId("count")).toHaveTextContent("Count: 1");
    });
  });

  test("should decrement count when - button is clicked", async () => {
    render(<WorkingCounter />);

    // Click + button twice, then - once
    fireEvent.click(screen.getByText("+"));
    fireEvent.click(screen.getByText("+"));
    fireEvent.click(screen.getByText("-"));

    await waitFor(() => {
      expect(screen.getByTestId("count")).toHaveTextContent("Count: 1");
    });
  });
});
