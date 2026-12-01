"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Menu, Moon, Sun, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import type { NavLink } from "@/types";

// shadcn ui imports for avatar
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navLinks: NavLink[] = [
    { label: "Home", href: "/" },
    { label: "All Books", href: "/all-books" },
    { label: "Add Book", href: "/add-Books" },
    { label: "My Books", href: "/my-books" },
    { label: "My Borrows", href: "/my-borrows" },
];

const authLinks: NavLink[] = [
    { label: "Login", href: "/login" },
    { label: "Signup", href: "/signup" },
];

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
    const [menuOpen, setMenuOpen] = useState(false);
    const { data: session } = authClient.useSession();
    const user = session?.user;

    const dark = useSyncExternalStore(
        subscribeToTheme,
        getThemeSnapshot,
        getServerThemeSnapshot
    );

    useEffect(() => {
        try {
            if (localStorage.getItem("theme") === "dark") {
                document.documentElement.classList.add("dark");
            }
        } catch {}
    }, []);

    const toggleTheme = () => {
        const next = !dark;
        document.documentElement.classList.toggle("dark", next);
        try {
            localStorage.setItem("theme", next ? "dark" : "light");
        } catch {}
    };

    const closeMenu = () => setMenuOpen(false);



    return (
        <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
            <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
                {/* Logo */}
                <Link
                    href="/"
                    onClick={closeMenu}
                    className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5"
                    aria-label="BookNook home"
                >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 sm:size-10">
                        <BookOpen className="size-5" strokeWidth={2.4} aria-hidden="true" />
                    </span>
                    <span className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                        BookNook
                    </span>
                </Link>

                {/* Center pill navigation — phones/tablets use the menu below */}
                <nav
                    aria-label="Main"
                    className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto rounded-full border border-slate-200 bg-slate-100 p-1 md:flex dark:border-slate-800 dark:bg-slate-900"
                >
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? "page" : undefined}
                                className={cn(
                                    "shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 text-xs font-medium transition-colors lg:px-4 lg:text-sm",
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

                {/* Theme toggle + auth actions + mobile menu button */}
                <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                        className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:size-10 sm:rounded-xl dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                        {dark ? (
                            <Moon className="size-[18px] sm:size-5" aria-hidden="true" />
                        ) : (
                            <Sun className="size-[18px] sm:size-5" aria-hidden="true" />
                        )}
                    </button>

                    {user ? (
                        <Link
                            href="/profile"
                            className="hidden items-center gap-2 rounded-full px-1 py-1 transition-colors hover:bg-slate-100 sm:flex dark:hover:bg-slate-800"
                            aria-label="Go to profile"
                        >
                            <Avatar className="size-9 border border-slate-200 dark:border-slate-700">
                                <AvatarImage src={user.image || ""} alt={user.name || "User"} />
                                <AvatarFallback className="bg-indigo-100 text-indigo-600 font-medium">
                                    {user.name?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                            <span className="hidden max-w-28 truncate pr-1 text-sm font-medium text-slate-700 lg:block dark:text-slate-300">
                                {user.name}
                            </span>
                        </Link>
                    ) : (
                        <div className="hidden items-center gap-1 sm:flex">
                            {authLinks.map((link) => {
                                const isActive = pathname === link.href;
                                const isPrimary = link.href === "/signup";

                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        aria-current={isActive ? "page" : undefined}
                                        className={cn(
                                            "whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition-colors lg:px-4 lg:text-sm",
                                            isPrimary && !isActive && "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700",
                                            isPrimary && isActive && "bg-indigo-700 text-white shadow-sm",
                                            !isPrimary && !isActive && "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
                                            !isPrimary && isActive && "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-white"
                                        )}
                                    >
                                        {link.label}
                                    </Link>
                                );
                            })}
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-menu"
                        className="flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 sm:size-10 sm:rounded-xl md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        {menuOpen ? (
                            <X className="size-5" aria-hidden="true" />
                        ) : (
                            <Menu className="size-5" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile / tablet menu: below md it replaces the pill navigation */}
            {menuOpen ? (
                <div
                    id="mobile-menu"
                    className="border-t border-slate-200 bg-white px-3 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 md:hidden dark:border-slate-800 dark:bg-slate-950"
                >
                    <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[1400px] flex-col gap-1">
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={closeMenu}
                                    aria-current={isActive ? "page" : undefined}
                                    className={cn(
                                        "flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors",
                                        isActive
                                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                            : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                    )}
                                >
                                    {link.label}
                                    {isActive ? <span className="size-1.5 rounded-full bg-current" /> : null}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="mx-auto mt-3 max-w-[1400px] border-t border-slate-200 pt-3 dark:border-slate-800">
                        {user ? (
                            <Link
                                href="/profile"
                                onClick={closeMenu}
                                className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                <Avatar className="size-9 border border-slate-200 dark:border-slate-700">
                                    <AvatarImage src={user.image || ""} alt={user.name || "User"} />
                                    <AvatarFallback className="bg-indigo-100 text-indigo-600 font-medium">
                                        {user.name?.charAt(0).toUpperCase() || "U"}
                                    </AvatarFallback>
                                </Avatar>
                                <span className="min-w-0 truncate">
                                    <span className="block truncate">{user.name}</span>
                                    <span className="block truncate text-xs font-normal text-slate-500 dark:text-slate-400">
                                        {user.email}
                                    </span>
                                </span>
                                <User className="ml-auto size-4 text-slate-400" aria-hidden="true" />
                            </Link>
                        ) : (
                            <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-2">
                                {authLinks.map((link) => {
                                    const isPrimary = link.href === "/signup";
                                    return (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            onClick={closeMenu}
                                            className={cn(
                                                "flex items-center justify-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                                                isPrimary
                                                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                                                    : "border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                            )}
                                        >
                                            {link.label}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            ) : null}
        </header>
    );
};

export default NavBarpage;
