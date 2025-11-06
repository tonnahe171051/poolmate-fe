import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

/**
 * Fill form field by label
 */
export async function fillFormField(labelText, value) {
  const user = userEvent.setup();
  const input = screen.getByLabelText(new RegExp(labelText, "i"));
  await user.clear(input);
  await user.type(input, value);
}

/**
 * Click button by text/role
 */
export async function clickButton(buttonText) {
  const user = userEvent.setup();
  const button = screen.getByRole("button", {
    name: new RegExp(buttonText, "i"),
  });
  await user.click(button);
}

/**
 * Wait for loading to finish
 */
export async function waitForLoadingToFinish() {
  await waitFor(() => {
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });
}

/**
 * Wait for element to appear
 */
export async function waitForElement(text) {
  return await screen.findByText(new RegExp(text, "i"));
}
