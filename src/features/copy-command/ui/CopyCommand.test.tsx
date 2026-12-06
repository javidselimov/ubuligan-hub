import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CopyCommand } from "./CopyCommand";

it("copies the command to the clipboard", async () => {
  const user = userEvent.setup();
  render(<CopyCommand command="npx skills add a/b" />);
  expect(screen.getByText("npx skills add a/b")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Copy command" }));

  await expect(navigator.clipboard.readText()).resolves.toBe("npx skills add a/b");
  expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
});
