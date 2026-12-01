import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "./App";

const wait = { timeout: 4000 };

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
}

describe("navigation", () => {
  it("sends logged-out visitors from a protected page to log in", async () => {
    renderAt("/dashboard");
    expect(await screen.findByRole("heading", { level: 1, name: "Log in" }, wait)).toBeInTheDocument();
  });

  it("shows the landing page at the home address", async () => {
    renderAt("/");
    expect(await screen.findByRole("heading", { level: 1, name: /learn programming/i }, wait)).toBeInTheDocument();
  });

  it("shows a 404 page for unknown addresses", async () => {
    renderAt("/does-not-exist");
    expect(await screen.findByRole("heading", { level: 1, name: "Page not found" }, wait)).toBeInTheDocument();
  });
});

describe("register and log in", () => {
  it("shows an error for each invalid field", async () => {
    renderAt("/register");
    await userEvent.click(await screen.findByRole("button", { name: "Create account" }, wait));
    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
  });

  it("creates an account and opens the dashboard", async () => {
    renderAt("/register");
    await userEvent.type(await screen.findByLabelText("Name", {}, wait), "Asha Rao");
    await userEvent.type(screen.getByLabelText("Email"), "asha@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "secret-pass");
    await userEvent.type(screen.getByLabelText("Confirm password"), "secret-pass");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { level: 1, name: /welcome back, asha/i }, wait)).toBeInTheDocument();
  });

  it("explains when no account exists for the email", async () => {
    renderAt("/login");
    await userEvent.type(await screen.findByLabelText("Email", {}, wait), "nobody@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "whatever");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText(/no account found/i, {}, wait)).toBeInTheDocument();
  });
});
