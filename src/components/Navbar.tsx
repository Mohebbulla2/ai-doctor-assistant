import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmergencyDialog } from "@/components/EmergencyDialog";
import { UserMenu } from "@/components/UserMenu";
import { useAuth } from "@/hooks/use-auth";

const links = [
  { to: "/", label: "Home" },
  { to: "/doctors", label: "Find Doctors" },
  { to: "/consult/$id", label: "AI Assistant", params: { id: "ai" } },
  { to: "/history", label: "Reports" },
  { to: "/health-tips", label: "Health Tips" },
  { to: "/pricing", label: "Pricing" },
] as const;

export function Navbar() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useRouterState({ select: (state) => state.location });
  const redirect =
    location.pathname === "/auth" || location.pathname === "/reset-password"
      ? undefined
      : location.href;

  const authArea = loading ? (
    <div className="h-10 w-40" aria-hidden />
  ) : user ? (
    <>
      <Button variant="subtle" size="sm" asChild>
        <Link to="/dashboard">📊 Dashboard</Link>
      </Button>
      <UserMenu />
    </>
  ) : (
    <>
      <Link
        to="/auth"
        search={{ mode: "signin", redirect }}
        className="whitespace-nowrap px-2 text-sm font-medium text-navy transition-colors hover:text-primary"
      >
        Sign In
      </Link>
      <Button variant="default" size="sm" asChild>
        <Link to="/auth" search={{ mode: "signup", redirect }}>
          Sign Up
        </Link>
      </Button>
    </>
  );

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border/60 bg-card/85 backdrop-blur-md">
      <nav className="mx-auto grid h-16 max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 sm:px-6 lg:flex lg:justify-between">
        <Link
          to="/"
          className="flex min-w-0 shrink-0 items-center gap-2 whitespace-nowrap text-xl font-bold text-navy"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-lg">
            🩺
          </span>
          AI <span className="text-primary">Doctor</span>
        </Link>

        <div className="hidden min-w-0 items-center gap-0 lg:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              params={"params" in l ? l.params : {}}
              className="whitespace-nowrap rounded-md px-2 py-2 text-sm font-medium text-navy/80 transition-colors hover:text-primary"
              activeProps={{ className: "text-primary" }}
              activeOptions={{ exact: true }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/"
            hash="contact"
            className="whitespace-nowrap rounded-md px-2 py-2 text-sm font-medium text-navy/80 transition-colors hover:text-primary"
          >
            Contact
          </Link>
        </div>

        <div className="hidden shrink-0 items-center gap-1 lg:flex">
          <EmergencyDialog />
          {authArea}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <EmergencyDialog />
          <Button
            variant="ghost"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-border bg-card px-4 pb-4 lg:hidden">
          <div className="flex flex-col py-2">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                params={"params" in l ? l.params : {}}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-sm font-medium text-navy hover:bg-muted"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/"
              hash="contact"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm font-medium text-navy hover:bg-muted"
            >
              Contact
            </Link>
          </div>
          <div
            className="flex items-center gap-3 border-t border-border pt-4"
            onClick={() => setOpen(false)}
          >
            {authArea}
          </div>
        </div>
      )}
    </header>
  );
}
