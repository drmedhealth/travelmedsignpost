import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { HandoutBlocks } from "./HandoutBlocks";
import { Segmented } from "./Segmented";
import { Switch } from "./Switch";

function SegmentedHarness() {
  const [value, setValue] = useState<"a" | "b" | "c">("a");
  return (
    <Segmented
      label="Pick"
      value={value}
      onChange={setValue}
      options={[
        { value: "a", label: "Alpha" },
        { value: "b", label: "Beta" },
        { value: "c", label: "Gamma" },
      ]}
    />
  );
}

describe("Segmented", () => {
  it("follows the radio-group keyboard pattern", async () => {
    const user = userEvent.setup();
    render(<SegmentedHarness />);
    const alpha = screen.getByRole("radio", { name: "Alpha" });
    expect(alpha).toHaveAttribute("aria-checked", "true");
    alpha.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Beta" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Gamma" })).toHaveAttribute("aria-checked", "true");
  });
});

describe("Switch", () => {
  it("is a labelled switch", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [on, setOn] = useState(false);
      return (
        <Switch id="s" checked={on} onChange={setOn} label="Large print" description="18 pt" />
      );
    }
    render(<Harness />);
    const toggle = screen.getByRole("switch", { name: "Large print" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});

describe("HandoutBlocks", () => {
  it("renders headings, lists and steps semantically", () => {
    render(
      <HandoutBlocks text={"# Title\n## When to call\n- Fever\n- Bleeding\n1. Rest\n2. Drink"} />,
    );
    expect(screen.getByRole("heading", { name: "Title", level: 2 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "When to call", level: 3 })).toBeInTheDocument();
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("renders **bold** as <strong> without showing the markers", () => {
    const { container } = render(<HandoutBlocks text={"- **Call 911** if you have chest pain"} />);
    expect(container.querySelector("strong")?.textContent).toBe("Call 911");
    expect(container.textContent).toBe("Call 911 if you have chest pain");
  });

  it("shows HTML in model output as text, never as markup", () => {
    const { container } = render(
      <HandoutBlocks
        text={'# <img src=x onerror="alert(1)">\n\n<script>alert("x")</script> **<b>hi</b>**'}
      />,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container.textContent).toContain('<script>alert("x")</script>');
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      '<img src=x onerror="alert(1)">',
    );
  });
});
