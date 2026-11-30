import { BookOpen } from "lucide-react";

const contactItems = [
    { label: "hello@booknook.com", href: "mailto:hello@booknook.com" },
    { label: "+880 1700 000000", href: "tel:+8801700000000" },
    { label: "Dhaka, Bangladesh" },
];

const socialLinks = [
    {
        label: "X",
        href: "https://x.com/booknook",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="size-[18px]"
            >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
        ),
    },
    {
        label: "Facebook",
        href: "https://www.facebook.com/booknook",
        icon: (
            <svg
                viewBox="0 0 320 512"
                fill="currentColor"
                aria-hidden="true"
                className="h-[17px] w-auto"
            >
                <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
            </svg>
        ),
    },
    {
        label: "Instagram",
        href: "https://www.instagram.com/booknook",
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="size-[18px]"
            >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
        ),
    },
];

const FooterPage = () => {
    return (
        <footer className="mt-auto bg-[#0f1733] text-slate-300">
            <div className="mx-auto w-full max-w-[1400px] px-4 pt-10 pb-8 sm:px-6 sm:pt-12 lg:px-8">
                <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[2fr_1fr_1fr]">
                    {/* Brand */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <div className="flex items-center gap-2.5">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/30">
                                <BookOpen className="size-5" strokeWidth={2.4} aria-hidden="true" />
                            </span>
                            <span className="text-xl font-bold tracking-tight text-white">
                                BookNook
                            </span>
                        </div>
                        <p className="mt-4 max-w-[340px] text-sm leading-relaxed text-slate-400">
                            A small online library. Add a book, borrow a book, return a book.
                        </p>
                    </div>

                    {/* Contact */}
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-white sm:text-base">Contact</p>
                        <div className="mt-4 space-y-2.5 text-sm text-slate-300 sm:text-base">
                            {contactItems.map((item) =>
                                item.href ? (
                                    <p key={item.label} className="break-words">
                                        <a
                                            href={item.href}
                                            className="transition-colors hover:text-white"
                                        >
                                            {item.label}
                                        </a>
                                    </p>
                                ) : (
                                    <p key={item.label}>{item.label}</p>
                                )
                            )}
                        </div>
                    </div>

                    {/* Social */}
                    <div>
                        <p className="text-sm font-bold text-white sm:text-base">Follow us</p>
                        <div className="mt-4 flex flex-wrap gap-3">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={social.label}
                                    className="flex size-11 items-center justify-center rounded-lg border border-slate-700 bg-white/5 text-slate-200 transition-colors hover:border-slate-500 hover:bg-white/10 hover:text-white"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Divider + copyright */}
                <div className="mt-8 border-t border-slate-700/60 pt-6 sm:mt-10">
                    <p className="text-xs text-slate-400 sm:text-sm">
                        © 2026 BookNook. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default FooterPage;
