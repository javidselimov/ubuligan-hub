import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

import { SearchSkillsInput } from "./SearchSkillsInput";

function Harness({ onChange }: { onChange?: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <SearchSkillsInput
      value={value}
      onValueChange={(v) => {
        setValue(v);
        onChange?.(v);
      }}
      resultCount={3}
    />
  );
}

it("reports typed text", async () => {
  const onChange = vi.fn<(value: string) => void>();
  render(<Harness onChange={onChange} />);
  await userEvent.type(screen.getByRole("searchbox"), "rev");
  expect(onChange).toHaveBeenLastCalledWith("rev");
  expect(screen.getByText("3 matches")).toBeInTheDocument();
});

it("focuses on '/' and clears on Escape", async () => {
  render(<Harness />);
  const input = screen.getByRole("searchbox");
  fireEvent.keyDown(document.body, { key: "/" });
  expect(input).toHaveFocus();
  await userEvent.type(input, "abc{Escape}");
  expect(input).toHaveValue("");
});
