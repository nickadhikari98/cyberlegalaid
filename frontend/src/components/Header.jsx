import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShieldStar, List, X, UserCircle, SignOut } from "@phosphor-icons/react";
import LoginDialog from "./LoginDialog";
import { useAuth } from "../lib/auth";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "./ui/dropdown-menu";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/report", label: "File Complaint" },
  { to: "/lawyers", label: "Advocates" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/about", label: "About" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <>
      <header data-testid="site-header" className="sticky top-0 z-30 glass-header">
        <div className="mx-auto max-w-7xl px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" data-testid="brand-logo" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-forest-900 text-cream">
              <ShieldStar size={20} weight="duotone" />
            </span>
            <div className="leading-tight">
              <div className="font-serif text-lg font-semibold tracking-tight">Cyber Legal Aid</div>
              <div className="overline text-[10px] text-muted-foreground -mt-0.5">by LexOrbit Technologies</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={({ isActive }) =>
                  `text-sm font-medium ${isActive ? "text-forest-900" : "text-muted-foreground hover:text-forest-900"}`
                }
                end={l.to === "/"}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger data-testid="user-menu-trigger" className="flex items-center gap-2 rounded-full border border-border bg-white px-3 py-2 text-sm hover:bg-forest-50">
                  <UserCircle size={20} weight="duotone" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.name || user.phone}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-card">
                  <DropdownMenuItem data-testid="menu-dashboard" onClick={() => nav("/dashboard")}>My Dashboard</DropdownMenuItem>
                  <DropdownMenuItem data-testid="menu-report" onClick={() => nav("/report")}>New Complaint</DropdownMenuItem>
                  {user.role === "admin" && (
                    <DropdownMenuItem data-testid="menu-admin" onClick={() => nav("/admin")}>Admin Panel</DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem data-testid="menu-logout" onClick={() => { logout(); nav("/"); }}>
                    <SignOut size={16} className="mr-2" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button data-testid="login-btn" onClick={() => setOpen(true)} className="btn-ghost text-sm py-2 px-4">
                Login
              </button>
            )}
            <Link data-testid="header-cta-report" to="/report" className="btn-accent hidden md:inline-flex text-sm py-2 px-4">
              Report Now
            </Link>
            <button data-testid="mobile-menu-toggle" onClick={() => setMobileOpen((v) => !v)} className="md:hidden p-2">
              {mobileOpen ? <X size={22} /> : <List size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-white">
            <div className="px-6 py-4 flex flex-col gap-3">
              {NAV_LINKS.map((l) => (
                <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                  className="text-sm text-forest-900" data-testid={`mobile-nav-${l.label.toLowerCase().replace(/\s+/g, '-')}`}>
                  {l.label}
                </NavLink>
              ))}
              <Link to="/report" onClick={() => setMobileOpen(false)} className="btn-accent w-full mt-2">Report Now</Link>
            </div>
          </div>
        )}
      </header>

      <LoginDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
