"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  ChevronRight,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/config";
import type { AuthUser } from "@/lib/types";
import { STAFF_ROLES } from "@/lib/types";

const NAV_LINKS = [
  { href: "/fleet", label: "Fleet" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/my-bookings", label: "My Bookings" },
];

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => {
        if (active) setUser(d.user || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setMenuOpen(false);
    setMobileOpen(false);
    window.location.href = "/";
  }

  const isStaff = user ? STAFF_ROLES.includes(user.role) : false;

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none">
        <div className="max-w-7xl mx-auto glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4 pointer-events-auto shadow-2xl shadow-black/50">
          {/* Top-left Brand Logo ONLY (not duplicated in hero) */}
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E50920] rounded-xl"
            aria-label={`${SITE_CONFIG.businessName} Home`}
          >
            <div className="h-10 w-10 rounded-xl overflow-hidden bg-black border border-white/15 shrink-0">
              <img
                src="/brand/maliks-logo.jpeg"
                alt="Malik’s Rent A Car Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="hidden sm:flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-white">
                Malik <span className="text-[#E50920]">Umar</span>
              </span>
              <span className="text-[10px] text-[#A1A8B5] tracking-wide">
                Lahore • Demo Build
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-[#A1A8B5] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="flex items-center gap-2">
            {SITE_CONFIG.demoMode && (
              <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#E50920]/15 text-[#FF6B7A] border border-[#E50920]/30">
                Demo Mode
              </span>
            )}

            <div className="relative hidden sm:block">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-white transition"
                  >
                    <User className="w-3.5 h-3.5 text-[#E50920]" />
                    <span className="max-w-[150px] truncate">
                      {user.fullName.replace(/\s*\(Demo.*\)$/i, "").trim()}
                    </span>
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 mt-2 w-56 glass-panel rounded-2xl p-2 shadow-2xl border border-white/15">
                      <div className="px-3 py-2 border-b border-white/10">
                        <p className="text-xs font-semibold text-white truncate">
                          {user.fullName}
                        </p>
                        <p className="text-[11px] text-[#A1A8B5] capitalize">
                          Role: {user.role.replace("_", " ")}
                        </p>
                      </div>
                      <Link
                        href="/my-bookings"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-white/90 hover:bg-white/10 rounded-xl mt-1"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" /> My Bookings
                      </Link>
                      {isStaff && (
                        <Link
                          href="/admin"
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-xs text-white/90 hover:bg-white/10 rounded-xl"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-[#E50920]" />{" "}
                          Operations Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded-xl mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href="/auth/login"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-white transition"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In
                </Link>
              )}
            </div>

            <Link
              href="/fleet"
              className="px-4 py-2 rounded-xl bg-[#E50920] hover:bg-[#FF1E36] text-white text-xs sm:text-sm font-semibold transition red-glow"
            >
              Book a Car
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom-Sheet Menu */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="flex-1"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="bg-[#14171E] border-t border-white/15 rounded-t-3xl p-5 pb-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src="/brand/maliks-logo.jpeg"
                  alt="Malik’s Rent A Car"
                  className="w-9 h-9 rounded-lg object-cover border border-white/10"
                />
                <div>
                  <p className="text-sm font-bold text-white">Malik Umar</p>
                  <p className="text-[11px] text-[#A1A8B5]">{SITE_CONFIG.slogan}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-white/5 text-white"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-sm font-medium text-white border border-white/5"
                >
                  {item.label}
                  <ChevronRight className="w-4 h-4 text-[#A1A8B5]" />
                </Link>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
              {user ? (
                <>
                  {isStaff && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="w-full py-3 px-4 rounded-2xl bg-white/10 text-white text-sm font-semibold text-center"
                    >
                      Open Admin Dashboard ({user.role})
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full py-3 px-4 rounded-2xl bg-red-500/15 text-red-300 text-sm font-semibold"
                  >
                    Sign Out ({user.fullName})
                  </button>
                </>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full py-3 px-4 rounded-2xl bg-white/10 text-white text-sm font-semibold text-center"
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
