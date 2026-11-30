"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
    { label: "Home", href: "/" },
    { label: "All Books", href: "/books" },
    { label: "Add Book", href: "/books/add" },
    { label: "My Books", href: "/my-books" },
    { label: "My Borrows", href: "/my-borrows" },
];

const LoginSigninLink = [
    { label: "Login", href: "/login" },
    { label: "SignIn", href: "/signin" },
]

// The dark mode class lives on <html>, so it is read as an external store:
// the MutationObserver keeps the icon in sync whenever the class changes.
const subscribeToTheme = (onChange: () => void) => {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
    });
    return () => observer.disconnect();
};

const getThemeSnapshot = () => document.documentElement.classList.contains("dark");

const getServerThemeSnapshot = () => false;

const NavBarpage = () => {
    const pathname = usePathname();
    const dark = useSyncExternalStore(
        subscribeToTheme,
        getThemeSnapshot,
        getServerThemeSnapshot
    );

    // Restore the saved theme after hydration (class is applied to <html> only).
    useEffect(() => {
        try {
            if (localStorage.getItem("theme") === "dark") {
                document.documentElement.classList.add("dark");
            }
        } catch {
            // storage unavailable — theme still applies for this session
        }
    }, []);

    const toggleTheme = () => {
        const next = !dark;
        document.documentElement.classList.toggle("dark", next);
        try {
            localStorage.setItem("theme", next ? "dark" : "light");
        } catch {
            // storage unavailable (private mode) — theme still applies for this session
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
            <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                {/* Logo */}
                <Link
                    href="/"
                    className="flex shrink-0 items-center gap-2.5"
                    aria-label="BookNook home"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
                        <BookOpen className="size-5" strokeWidth={2.4} aria-hidden="true" />
                    </span>
                    <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        BookNook
                    </span>
                </Link>

                {/* Center pill navigation */}
                <nav
                    aria-label="Main"
                    className="order-3 flex w-full max-w-full items-center gap-1 overflow-x-auto rounded-full border border-slate-200 bg-slate-100 p-1 md:order-none md:w-auto md:flex-1 md:justify-center dark:border-slate-800 dark:bg-slate-900"
                >
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                                        : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                )}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Theme toggle + avatar */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                        className="flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                        {dark ? (
                            <Moon className="size-5" aria-hidden="true" />
                        ) : (
                            <Sun className="size-5" aria-hidden="true" />
                        )}
                    </button>

                    {LoginSigninLink.map((link) => {
                        const isActive = pathname === link.href;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                                        : "text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                )}
                            >
                                {link.label}
                            </Link>
                        );
                    })}

                </div>
            </div>
        </header>
    );
};

export default NavBarpage;
