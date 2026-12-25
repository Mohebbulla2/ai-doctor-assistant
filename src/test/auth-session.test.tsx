import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "@/hooks/use-auth";

const mocks = vi.hoisted(() => ({
  navigate: vi.fn(),
  invalidate: vi.fn(),
  cancel: vi.fn().mockResolvedValue(undefined),
  clear: vi.fn(),
  signOut: vi.fn().mockResolvedValue({ error: null }),
  listener: undefined as undefined | ((event: string, session: unknown) => void),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mocks.navigate,
  useRouter: () => router,
}));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => queryClient }));
const router = { invalidate: mocks.invalidate };
const queryClient = { cancelQueries: mocks.cancel, clear: mocks.clear, invalidateQueries: vi.fn() };
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (listener: typeof mocks.listener) => {
        mocks.listener = listener;
        return { data: { subscription: { unsubscribe: vi.fn() } } };
      },
      getUser: async () => ({ data: { user: { id: "patient" } } }),
      signOut: mocks.signOut,
    },
  },
}));
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(cleanup);
describe("sign-out hygiene", () => {
  it("signs out to Home with replacement and preserves stored history", async () => {
    localStorage.setItem("aidoc:patient:consultations", "saved");
    localStorage.setItem("aidoc:patient:appointments", "appointments");
    localStorage.setItem("aidoc:patient:contacts", "[123]");
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      await result.current.signOut();
    });
    expect(result.current.user).toBeNull();
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/", replace: true });
    expect(mocks.cancel).toHaveBeenCalled();
    expect(mocks.clear).toHaveBeenCalled();
    expect(localStorage.getItem("aidoc:patient:consultations")).toBe("saved");
    expect(localStorage.getItem("aidoc:patient:appointments")).toBe("appointments");
    expect(localStorage.getItem("aidoc:patient:contacts")).toBe("[123]");
  });
  it("handles a remote SIGNED_OUT without refetching protected data", async () => {
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      mocks.listener?.("SIGNED_OUT", null);
    });
    expect(result.current.user).toBeNull();
    expect(mocks.navigate).toHaveBeenCalledWith({ to: "/", replace: true });
    expect(mocks.invalidate).not.toHaveBeenCalled();
    expect(queryClient.invalidateQueries).not.toHaveBeenCalled();
  });
});
