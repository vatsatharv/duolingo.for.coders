import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

const wait = { timeout: 4000 };

function openPractice(query: string) {
  localStorage.setItem("redcap-session", JSON.stringify({ token: "t", email: "asha@example.com", name: "Asha" }));
  return render(
    <MemoryRouter initialEntries={[`/practice${query}`]}>
      <App />
    </MemoryRouter>
  );
}

describe("Practice quiz flow", () => {
  beforeEach(() => localStorage.clear());

  it("marks a correct answer as solved", async () => {
    openPractice("?question=qz1");
    await userEvent.click(await screen.findByRole("radio", { name: "def" }, wait));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByRole("heading", { name: "Solved" }, wait)).toBeInTheDocument();
  });

  it("says not quite for a wrong answer", async () => {
    openPractice("?question=qz1");
    await userEvent.click(await screen.findByRole("radio", { name: "func" }, wait));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByRole("heading", { name: "Not quite yet" }, wait)).toBeInTheDocument();
  });

  it("asks for an answer before checking", async () => {
    openPractice("?question=qz1");
    await userEvent.click(await screen.findByRole("button", { name: "Check answer" }, wait));
    expect(await screen.findByText("Choose an answer first.")).toBeInTheDocument();
  });

  it("does not crash on an unknown language in the address", async () => {
    openPractice("?language=does-not-exist&topic=x");
    expect(await screen.findByText(/no questions match/i, {}, wait)).toBeInTheDocument();
  });

  it("shows and hides the hint", async () => {
    openPractice("?question=qz1");
    await userEvent.click(await screen.findByRole("button", { name: "Show hint" }, wait));
    expect(screen.getByText(/three-letter keyword/i)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Hide hint" }));
    expect(screen.queryByText(/three-letter keyword/i)).not.toBeInTheDocument();
  });
});
