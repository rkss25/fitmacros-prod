import React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  submit: vi.fn(),
  feedback: vi.fn(),
  serialize: vi.fn(),
}));
vi.mock("../../../stores/authStore.selectors", () => ({
  useAuthUser: () => null,
}));
vi.mock("../../../stores/profileStore.selectors", () => ({
  useSavedProfile: () => null,
}));
vi.mock("../../../stores/uiStore.selectors", () => ({
  useResolveFeedbackAction: () => mocks.feedback,
}));
vi.mock("../../../platform/bot-protection/botProtectionService.web", () => ({
  default: { implementation: { isConfigured: () => false } },
}));
vi.mock("../lib/publicSubmissionApi", () => ({
  submitContactInquiry: mocks.submit,
}));
vi.mock("../lib/publicSubmissionAttachments", () => ({
  serializePublicSubmissionAttachments: mocks.serialize,
}));
vi.mock("../components/PublicPageFormShell", () => ({
  default: ({ children }) => <section>{children}</section>,
}));
vi.mock("../components/PublicSupportSubmissionForm", () => ({
  default: ({ values, errors, onChange, onSubmit, submitting }) => (
    <form onSubmit={onSubmit}>
      {["name", "email", "topic", "message"].map((name) => (
        <label key={name}>
          {name}
          <input name={name} value={values[name]} onChange={onChange} />
        </label>
      ))}
      <p role="status">{Object.values(errors).join(" ")}</p>
      <button disabled={submitting}>{submitting ? "Sending" : "Submit"}</button>
    </form>
  ),
}));
import ContactForm from "../components/ContactForm";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.serialize.mockResolvedValue([]);
});
afterEach(cleanup);
function fill() {
  for (const [name, value] of Object.entries({
    name: "Sample visitor",
    email: "sample@example.com",
    topic: "General Inquiry",
    message:
      "Please explain how I can update the saved meal serving size in my account.",
  }))
    fireEvent.change(screen.getByLabelText(name), { target: { name, value } });
}
describe("modern contact presentation retains the production controller", () => {
  it("rejects invalid input before invoking any submission service", () => {
    render(<ContactForm presentation="modern" />);
    fireEvent.click(screen.getByText("Submit"));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Please add your name.",
    );
    expect(mocks.submit).not.toHaveBeenCalled();
  });
  it("retains loading and success states through the existing API boundary", async () => {
    let resolve;
    mocks.submit.mockImplementation(
      () =>
        new Promise((done) => {
          resolve = done;
        }),
    );
    render(<ContactForm presentation="modern" />);
    fill();
    fireEvent.click(screen.getByText("Submit"));
    await waitFor(() => expect(screen.getByText("Sending")).toBeDisabled());
    expect(mocks.submit).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "sample@example.com",
        topic: "General Inquiry",
        attachments: [],
        turnstileToken: "",
      }),
    );
    await act(async () => resolve({ ok: true }));
    expect(mocks.feedback).toHaveBeenCalledWith({
      variant: "success",
      message: "Your message was sent.",
    });
    expect(screen.getByLabelText("message")).toHaveValue("");
  });
  it("retains failed-message contents for retry", async () => {
    mocks.submit.mockResolvedValue({
      ok: false,
      error: "Test service unavailable",
    });
    render(<ContactForm presentation="modern" />);
    fill();
    fireEvent.click(screen.getByText("Submit"));
    await waitFor(() =>
      expect(mocks.feedback).toHaveBeenCalledWith({
        variant: "error",
        message: "Test service unavailable",
      }),
    );
    expect(screen.getByLabelText("message").value).toContain("saved meal");
    expect(screen.getByText("Submit")).toBeEnabled();
  });
});
