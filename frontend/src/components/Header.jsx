import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShieldCheck, List, X, UserCircle, SignOut, CaretDown } from "@phosphor-icons/react";
import LoginDialog from "./LoginDialog";
import { useAuth } from "../lib/auth";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "./ui/dropdown-menu";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/pricing", label: "Pricing" },
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <>
      <header data-testid="site-header" className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-border">
        <div className="container-x h-16 flex items-center justify-between gap-6">
          <Link to="/" data-testid="brand-logo" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-navy-800 text-white shadow-sm">
              <ShieldCheck size={20} weight="fill" />
            </span>
            <div className="leading-tight">
              <div className="text-[15px] font-bold tracking-tight text-navy-900">Cyber Legal Aid</div>
              <div className="text-[10px] text-ash-500 -mt-0.5 tracking-wider">BY LEXORBIT TECHNOLOGIES</div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === "/"}
                data-testid={`nav-${l.label.toLowerCase()}`}
                className={({ isActive }) => `link-nav ${isActive ? "text-navy-900" : ""}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger data-testid="user-menu-trigger" className="hidden sm:flex items-center gap-2 rounded-md border border-border bg-white px-3 py-2 text-sm hover:bg-ash-50">
                  <UserCircle size={18} weight="duotone" className="text-navy-700" />
                  <span className="max-w-[120px] truncate text-navy-900 font-medium">{user.name || user.phone}</span>
                  <CaretDown size={12} />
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
              <button data-testid="login-btn" onClick={() => setOpen(true)} className="hidden sm:inline-flex btn-secondary text-xs py-2 px-4">
                Login
              </button>
            )}
            <Link data-testid="header-cta-report" to="/report" className="btn-primary text-xs py-2 px-4 hidden sm:inline-flex">
              Start Complaint
            </Link>
            <button data-testid="mobile-menu-toggle" onClick={() => setMobileOpen((v) => !v)} className="lg:hidden p-2 -mr-2">
              {mobileOpen ? <X size={22} /> : <List size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-border bg-white">
            <div className="container-x py-4 flex flex-col gap-2">
              {NAV.map((l) => (
                <NavLink key={l.to} to={l.to} onClick={() => setMobileOpen(false)}
                  data-testid={`mobile-nav-${l.label.toLowerCase()}`}
                  className="py-2 text-sm font-medium text-navy-900 hover:text-navy-700">
                  {l.label}
                </NavLink>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-3 mt-2 border-t border-border">
                <button onClick={() => { setOpen(true); setMobileOpen(false); }} className="btn-secondary w-full text-xs py-2">Login</button>
                <Link to="/report" onClick={() => setMobileOpen(false)} className="btn-primary w-full text-xs py-2">Start Complaint</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <LoginDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
