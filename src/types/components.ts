/**
 * Props and local shapes for every component under `src/components`
 * (shadcn-generated `src/components/ui/*` keep their own props; `modules.ts`
 * exposes each file's exports and `ComponentProps<typeof X>` can derive props
 * from any component).
 */
import type { IconType } from "react-icons";
import type { Book } from "./book";
import type { CoverArtShape } from "./ui";

/* ------------------------------------------------------------------ shared */

/** `src/components/shared/CoverArt.tsx`. */
export type CoverArtProps = {
    shape: CoverArtShape;
    title: string;
    ink: string;
};

/** `src/components/shared/ImageCard.tsx`. */
export type ImageCardProps = {
    /** Image URL (local path or absolute URL). */
    src: string;
    /** Accessible description for the image. */
    alt: string;
    /** Responsive `sizes` hint for the optimized image. */
    sizes?: string;
    /** Classes applied to the image element. */
    className?: string;
    /** Keep the caller's positioning; `fill` requires a positioned parent. */
    priority?: boolean;
    /** Hide the image if it fails to load. Defaults to true. */
    hideOnError?: boolean;
};

/** `src/components/toast-provider.tsx`. */
export type ToastProviderProps = Record<string, never>;

/* -------------------------------------------------------------------- home */

/** `src/components/home/banner/banner.tsx` slide CTA. */
export type BannerSlideCta = { label: string; href: string };

/** `src/components/home/banner/banner.tsx` slide. */
export type BannerSlide = {
    badge: string;
    title: string[];
    description: string;
    cta: BannerSlideCta;
    gallery: [string, string];
    image: string;
    /** Portrait crop; when omitted the desktop image is reused on mobile. */
    mobileImage?: string;
};

/** Props of `BannerControls` inside the banner. */
export type BannerControlsProps = {
    cta: BannerSlideCta;
    index: number;
    count: number;
};

/** `src/components/home/banner/banner.tsx` `Banner`. */
export type BannerProps = Record<string, never>;

/** `src/components/home/how-borrowing-works/how-borrowing-works.tsx`. */
export type HowBorrowingWorksStep = {
    title: string;
    description: string;
    tone: string;
};

/** `src/components/home/how-borrowing-works/how-borrowing-works.tsx`. */
export type HowBorrowingWorksProps = Record<string, never>;

/** `src/components/home/new-arrivals/new-arrivals.tsx`. */
export type NewArrivalsProps = Record<string, never>;

/** `src/components/home/top-books/top-books.tsx`. */
export type TopBooksProps = Record<string, never>;

/** `src/components/home/new-arrivals` / `top-books` cover artwork. */
export type CoverTone = {
    cover: string;
    ink: string;
    shape: CoverArtShape;
};

/** Card tone for `TopBooks`. */
export type BookCardTone = {
    card: string;
    soft: string;
    muted: string;
    decor: string;
};

/** `src/components/home/navbar/NabBar.tsx` link. */
export type NavLink = { label: string; href: string };

/** `src/components/home/navbar/NabBar.tsx`. */
export type NavBarProps = Record<string, never>;

/** `src/components/home/footer/Footer.tsx`. */
export type FooterProps = Record<string, never>;

/** `src/components/home/footer/Footer.tsx` link. */
export type FooterLink = { label: string; href: string };

/** `src/components/home/footer/Footer.tsx` social link. */
export type SocialLink = {
    label: string;
    href: string;
    icon: IconType;
};

/** `src/components/home/footer/Footer.tsx` contact row. */
export type ContactItem = {
    label: string;
    icon: IconType;
    href?: string;
};

/** `src/components/home/profile/page.tsx` (`UserMenu`). */
export type UserMenuProps = Record<string, never>;

/* ------------------------------------------------------------------- login */

/** `src/components/login/login.tsx`. */
export type LoginFormProps = Record<string, never>;

/** `GoogleIcon` in `login.tsx` / `signUp.tsx`. */
export type GoogleIconProps = { className?: string };

/* ------------------------------------------------------------------ signup */

/** `src/components/signup/signUp.tsx`. */
export type SignupFormProps = Record<string, never>;

/** Form fields collected on signup. */
export type SignUpFormData = {
    name: string;
    email: string;
    password: string;
    photoUrl: string;
    /** Optional username; used with name + email to match a user's own books. */
    username?: string;
};

/* ------------------------------------------------------- all-books (list/detail) */

/** `src/components/all-books/AllBooksClient.tsx`. */
export type AllBooksClientProps = { books: Book[] };

/** `src/components/all-books/BookDetailsClient.tsx`. */
export type BookDetailsClientProps = { id: string; book: Book };
