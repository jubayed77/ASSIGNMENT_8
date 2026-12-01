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
            className="mt-auto border-t border-slate-800 bg-slate-950 text-slate-300"
        >
            <div className="mx-auto w-full max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8">
                {/* 12-column grid: 5 + 2 + 2 + 2 = 11, leaving 1 empty column */}
                <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                    {/* Left section: logo, description, social icons */}
                    <div className="md:col-span-5">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-3"
                            aria-label="BookNook home"
                        >
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                <FaBookOpen
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <span className="text-xl font-bold tracking-tight text-white">
                                BookNook
                            </span>
                        </Link>

                        <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
                            A community-powered library for discovering,
                            borrowing, and sharing books. Find your next read
                            and pass it on when you are done.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.label}
                                    title={social.label}
                                    className="flex size-9 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-300 transition-colors duration-200 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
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
                    <nav aria-label="Quick links" className="md:col-span-2">
                        <h2 className={sectionHeadingClass}>Quick Links</h2>
                        <ul className="mt-4 space-y-3">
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
                    <nav aria-label="Book categories" className="md:col-span-2">
                        <h2 className={sectionHeadingClass}>Categories</h2>
                        <ul className="mt-4 space-y-3">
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
                    <div className="md:col-span-2">
                        <h2 className={sectionHeadingClass}>Contact</h2>
                        <ul className="mt-4 space-y-3">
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
                <div className="mt-10 flex flex-col gap-4 border-t border-slate-800 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-400">
                        © {year} BookNook. All rights reserved.
                    </p>

                    <div className="flex flex-wrap items-center gap-6">
                        <a
                            href="#"
                            className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                        >
                            Privacy Policy
                        </a>
                        <a
                            href="#"
                            className="text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                        >
                            Terms
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
