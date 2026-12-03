
import type { IconType } from "react-icons";
import type { Book } from "./book";
import type { CoverArtShape } from "./ui";

export type CoverArtProps = {
    shape: CoverArtShape;
    title: string;
    ink: string;
};

export type ImageCardProps = {

    src: string;

    alt: string;

    sizes?: string;

    className?: string;

    priority?: boolean;

    hideOnError?: boolean;
};

export type ToastProviderProps = Record<string, never>;

export type BannerSlideCta = { label: string; href: string };

export type BannerSlide = {
    badge: string;
    title: string[];
    description: string;
    cta: BannerSlideCta;
    gallery: [string, string];
    image: string;

    mobileImage?: string;
};

export type BannerControlsProps = {
    cta: BannerSlideCta;
    index: number;
    count: number;
};

export type BannerProps = Record<string, never>;

export type HowBorrowingWorksStep = {
    title: string;
    description: string;
    tone: string;
};

export type HowBorrowingWorksProps = Record<string, never>;

export type NewArrivalsProps = Record<string, never>;

export type TopBooksProps = Record<string, never>;

export type CoverTone = {
    cover: string;
    ink: string;
    shape: CoverArtShape;
};

export type BookCardTone = {
    card: string;
    soft: string;
    muted: string;
    decor: string;
};

export type NavLink = { label: string; href: string };

export type NavBarProps = Record<string, never>;

export type FooterProps = Record<string, never>;

export type FooterLink = { label: string; href: string };

export type SocialLink = {
    label: string;
    href: string;
    icon: IconType;
};

export type ContactItem = {
    label: string;
    icon: IconType;
    href?: string;
};

export type UserMenuProps = Record<string, never>;

export type LoginFormProps = Record<string, never>;

export type GoogleIconProps = { className?: string };

export type SignupFormProps = Record<string, never>;

export type SignUpFormData = {
    name: string;
    email: string;
    password: string;
    photoUrl: string;

    username?: string;
};

export type AllBooksClientProps = { books: Book[] };

export type BookDetailsClientProps = { id: string; book: Book };
