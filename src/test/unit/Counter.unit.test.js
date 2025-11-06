import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Component đơn giản để demo unit test
const Counter = ({ initialCount = 0 }) => {
  const [count, setCount] = React.useState(initialCount);

  return (
    <div>
      <p data-testid="count">Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      <button onClick={() => setCount(count - 1)}>Decrement</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
};

describe("Counter Unit Test", () => {
  test("renders với initial count", () => {
    render(<Counter initialCount={5} />);

    expect(screen.getByTestId("count")).toHaveTextContent("Count: 5");
  });

  test("increment tăng count", async () => {
    const user = userEvent.setup();
    render(<Counter />);

    await user.click(screen.getByText("Increment"));

    expect(screen.getByTestId("count")).toHaveTextContent("Count: 1");
  });

  test("decrement giảm count", async () => {
    const user = userEvent.setup();
    render(<Counter initialCount={3} />);

    await user.click(screen.getByText("Decrement"));

    expect(screen.getByTestId("count")).toHaveTextContent("Count: 2");
  });

  test("reset về 0", async () => {
    const user = userEvent.setup();
    render(<Counter initialCount={10} />);

    await user.click(screen.getByText("Reset"));

    expect(screen.getByTestId("count")).toHaveTextContent("Count: 0");
  });
});
