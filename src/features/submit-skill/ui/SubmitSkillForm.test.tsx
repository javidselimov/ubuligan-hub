import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SubmitSkillForm } from "./SubmitSkillForm";

afterEach(() => vi.restoreAllMocks());

it("shows a validation error for a bad repo", async () => {
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  const user = userEvent.setup();
  render(<SubmitSkillForm hubRepo="me/hub" />);

  await user.type(screen.getByLabelText(/--repo/), "not a repo");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  expect(await screen.findByText(/Use owner\/repo/)).toBeInTheDocument();
  expect(open).not.toHaveBeenCalled();
});

it("opens a prefilled issue for a valid repo", async () => {
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  const user = userEvent.setup();
  render(<SubmitSkillForm hubRepo="me/hub" />);

  await user.type(screen.getByLabelText(/--repo/), "https://github.com/a/b");
  await user.click(screen.getByRole("button", { name: /submit/i }));

  expect(await screen.findByRole("status")).toHaveTextContent("Issue form opened");
  const url = new URL(String(open.mock.calls[0]?.[0]));
  expect(url.pathname).toBe("/me/hub/issues/new");
  expect(url.searchParams.get("repo")).toBe("a/b");
});
