import { beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { DoctorActions } from "@/components/DoctorActions";
import { doctors } from "@/lib/doctors";
import { getAppointments, getContacts } from "@/lib/storage";
vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({ user: { id: "test-user", user_metadata: { full_name: "Test Patient" } } }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
}));
vi.mock("sonner", () => ({ toast: vi.fn() }));
beforeEach(() => {
  cleanup();
  localStorage.clear();
});
it("saves a busy doctor's appointment and counts one contact", () => {
  const d = doctors.find((d) => d.availability === "busy");
  if (!d) throw new Error("Missing busy doctor");
  render(<DoctorActions doctor={d} book />);
  fireEvent.click(screen.getByRole("button", { name: "Book Appointment" }));
  expect(screen.getByLabelText("Patient name")).toHaveValue("Test Patient");
  fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Joint pain" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  expect(getAppointments("test-user")).toHaveLength(1);
  expect(getAppointments("test-user")[0]?.doctorId).toBe(d.id);
  expect(getContacts("test-user")).toHaveLength(1);
});
it("repeat chats count, fourth contact is blocked, unavailable never counts", () => {
  const d = doctors.find((d) => d.availability === "available");
  if (!d) throw new Error("Missing doctor");
  const { unmount } = render(<DoctorActions doctor={d} />);
  for (let i = 0; i < 4; i++)
    fireEvent.click(screen.getByRole("button", { name: "Chat with Doctor" }));
  expect(getContacts("test-user")).toHaveLength(3);
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  unmount();
  const unavailable = doctors.find((d) => d.availability === "unavailable");
  if (!unavailable) throw new Error("Missing unavailable doctor");
  render(<DoctorActions doctor={unavailable} book />);
  fireEvent.click(screen.getByRole("button", { name: "Chat with Doctor" }));
  expect(getContacts("test-user")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: "Book Appointment" }));
  expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
  expect(getAppointments("test-user")).toHaveLength(0);
});
