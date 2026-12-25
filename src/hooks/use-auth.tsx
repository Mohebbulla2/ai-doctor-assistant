import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { safeAuthRedirect } from "@/lib/auth-validation";

interface AuthState {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === "PASSWORD_RECOVERY") {
        sessionStorage.setItem("aidoc:recovery", "true");
        sessionStorage.removeItem("aidoc:post-auth");
        window.dispatchEvent(new Event("aidoc-recovery"));
        return;
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      if (event === "SIGNED_OUT") {
        sessionStorage.removeItem("aidoc:post-auth");
        sessionStorage.removeItem("aidoc:recovery");
        // Do not invalidate a protected route before Home replaces it.
        void queryClient.cancelQueries().then(() => queryClient.clear());
        void navigate({ to: "/", replace: true });
        return;
      }
      void router.invalidate();
      void queryClient.invalidateQueries();
      if (event === "SIGNED_IN") {
        const target = sessionStorage.getItem("aidoc:post-auth");
        if (target && window.location.pathname !== "/reset-password") {
          sessionStorage.removeItem("aidoc:post-auth");
          void navigate({ to: safeAuthRedirect(target), replace: true });
        }
      }
    });
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      setLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [router, queryClient, navigate]);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setUser(null);
    await navigate({ to: "/", replace: true });
  };

  return <AuthContext.Provider value={{ user, loading, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
