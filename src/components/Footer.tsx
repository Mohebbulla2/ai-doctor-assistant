import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function Footer() {
  const [email, setEmail] = useState("");

  return (
    <footer className="no-print bg-footer text-footer-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-xl font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-lg">
              🩺
            </span>
            AI Doctor
          </div>
          <p className="mt-4 text-sm leading-relaxed text-footer-muted">
            AI-powered healthcare assistant offering instant medical guidance, specialist matching
            and personalized health reports.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">
            Quick Links
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-footer-muted">
            <li>
              <Link to="/doctors" className="hover:text-footer-foreground">
                Find Doctors
              </Link>
            </li>
            <li>
              <Link to="/history" className="hover:text-footer-foreground">
                Medical Reports
              </Link>
            </li>
            <li>
              <Link to="/health-tips" className="hover:text-footer-foreground">
                Health Tips
              </Link>
            </li>
            <li>
              <Link to="/pricing" className="hover:text-footer-foreground">
                Pricing
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-footer-foreground">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div id="contact" className="scroll-mt-24">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">
            Project
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-footer-muted">
            Final-semester CSE project, National University, Bangladesh — prototype for educational
            purposes.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-primary">
            Newsletter
          </h3>
          <p className="mt-4 text-sm text-footer-muted">
            Weekly health tips straight to your inbox.
          </p>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) {
                toast.error("Please enter a valid email address.");
                return;
              }
              toast.success("Thanks for subscribing!");
              setEmail("");
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-10 min-w-0 flex-1 rounded-lg border border-footer-border bg-footer px-3 text-sm text-footer-foreground placeholder:text-footer-muted focus:border-primary focus:outline-none"
            />
            <Button type="submit" size="default" aria-label="Subscribe">
              <Send />
            </Button>
          </form>
        </div>
      </div>
      <p className="mx-auto max-w-7xl px-4 pb-6 text-center text-xs text-footer-muted">
        Prototype for educational purposes. Doctor information and availability are shown for
        demonstration. Chat and booking do not contact the doctor.
      </p>
      <div className="border-t border-footer-border">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-footer-muted sm:px-6">
          © {new Date().getFullYear()} AI Doctor. For information only — not a substitute for
          professional medical advice.
        </p>
      </div>
    </footer>
  );
}
