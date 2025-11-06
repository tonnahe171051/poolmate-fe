import React from "react";
import { render, screen } from "@testing-library/react";

// Đây là test đơn giản nhất - không cần MSW
const HelloWorld = () => <h1>Hello World</h1>;

describe("Hello World Simple Test", () => {
  test("renders hello world", () => {
    render(<HelloWorld />);
    expect(screen.getByText("Hello World")).toBeInTheDocument();
  });
});
