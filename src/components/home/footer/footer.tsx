import Link from "next/link";
import type { IconType } from "react-icons";
import {
    FaBookOpen,
    FaFacebookF,
    FaGithub,
    FaInstagram,
    FaLinkedinIn,
    FaWhatsapp,
    FaXTwitter,
} from "react-icons/fa6";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";

const quickLinks = [
    { label: "Home", href: "/" },
    { label: "All Books", href: "/all-books" },
    { label: "New Arrivals", href: "/#new-arrivals" },
    { label: "Add Book", href: "/add-Books" },
];

const categories = [
    { label: "Fiction", href: "/all-books?category=Fiction" },
    { label: "Science Fiction", href: "/all-books?category=Science+Fiction" },
    { label: "History", href: "/all-books?category=History" },
    { label: "Self-help", href: "/all-books?category=Self-help" },
];

// Replace the X, Instagram and LinkedIn URLs with your own profile links.
const socialLinks: { label: string; href: string; icon: IconType }[] = [
    {
        label: "Facebook",
        href: "https://www.facebook.com/MD9JUBAYED/?viewas=100000686899395",
        icon: FaFacebookF,
    },
    { label: "X (Twitter)", href: "https://x.com", icon: FaXTwitter },
    { label: "Instagram", href: "https://instagram.com", icon: FaInstagram },
    { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
    {
        label: "WhatsApp",
        href: "https://wa.me/8801319070937",
        icon: FaWhatsapp,
    },
    {
        label: "GitHub",
        href: "https://github.com/jubayed77",
        icon: FaGithub,
    },
];

type ContactItem = {
    label: string;
    icon: IconType;
    href?: string;
};

const contactItems: ContactItem[] = [
    { label: "Dhaka, Bangladesh", icon: FiMapPin },
    {
        label: "01319070937",
        href: "tel:+8801319070937",
        icon: FiPhone,
    },
    {
        label: "jubayedeng@email.com",
        href: "mailto:jubayedeng@email.com",
        icon: FiMail,
    },
];

const linkClass =
    "inline-block text-sm leading-6 text-slate-400 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-400";

const sectionHeadingClass = "text-sm font-semibold leading-6 text-white";

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer
            aria-label="Footer"
            className="relative mt-auto overflow-hidden border-t border-white/10 bg-slate-950 text-slate-300"
        >
            {/* Soft glow behind the brand area */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl"
            />

            <div className="relative mx-auto w-full max-w-[1240px] px-4 pt-14 pb-8 sm:px-6 lg:px-8 lg:pt-16">
                <div className="grid grid-cols-1 items-start gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-8">
                    {/* Brand */}
                    <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3"
                            aria-label="BookNook home"
                        >
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
                                <FaBookOpen
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <span className="text-xl font-bold tracking-tight text-white">
                                BookNook
                            </span>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-6 text-slate-400">
                            A community-powered library for discovering,
                            borrowing, and sharing books. Find your next read
                            and pass it on when you are done.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-2.5">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.label}
                                    title={social.label}
                                    className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-slate-400 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-indigo-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                                >
                                    <social.icon
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick links */}
                    <nav aria-label="Quick links" className="min-w-0">
                        <h2 className={sectionHeadingClass}>Quick Links</h2>
                        <ul className="mt-5 space-y-3">
                            {quickLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className={linkClass}
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Categories */}
                    <nav aria-label="Book categories" className="min-w-0">
                        <h2 className={sectionHeadingClass}>Categories</h2>
                        <ul className="mt-5 space-y-3">
                            {categories.map((category) => (
                                <li key={category.label}>
                                    <Link
                                        href={category.href}
                                        className={linkClass}
                                    >
                                        {category.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {/* Contact */}
                    <div className="min-w-0">
                        <h2 className={sectionHeadingClass}>Contact</h2>
                        <ul className="mt-5 space-y-3">
                            {contactItems.map((item) => (
                                <li
                                    key={item.label}
                                    className="flex min-w-0 items-start gap-3"
                                >
                                    <item.icon
                                        className="mt-1 size-4 shrink-0 text-indigo-400"
                                        aria-hidden="true"
                                    />
                                    {item.href ? (
                                        <a
                                            href={item.href}
                                            className={`${linkClass} min-w-0 break-words`}
                                        >
                                            {item.label}
                                        </a>
                                    ) : (
                                        <span className="min-w-0 break-words text-sm leading-6 text-slate-400">
                                            {item.label}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:mt-14 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500 sm:text-sm">
                        © {year} BookNook. All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center gap-6">
                        <a
                            href="#"
                            className="text-xs text-slate-500 transition-colors duration-200 hover:text-white sm:text-sm"
                        >
                            Privacy Policy
                        </a>
                        <a
                            href="#"
                            className="text-xs text-slate-500 transition-colors duration-200 hover:text-white sm:text-sm"
                        >
                            Terms
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
