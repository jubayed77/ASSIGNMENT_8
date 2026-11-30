"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    useCarousel,
    type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

type BannerSlide = {
    badge: string;
    title: string[];
    description: string;
    cta: { label: string; href: string };
    gallery: [string, string];
    image: string;
    // Set this when a portrait crop exists (e.g. /bannerImage/banner-1-mobile.jpg).
    // When omitted, the desktop image is reused with object-cover on mobile.
    mobileImage?: string;
};

const slides: BannerSlide[] = [
    {
        badge: "Add · Borrow · Return",
        title: ["Your next read", "is one borrow", "away."],
        description:
            "Browse the shelf, borrow a book for a few days and return it when you are done. Anyone can add a book.",
        cta: { label: "Browse Books", href: "/books" },
        image: "/bannerImage/2.png",
        gallery: ["/bannerImage/1.png", "/bannerImage/2.png"],
    },
    {
        badge: "Track · Remind · Return",
        title: ["Never lose track", "of a borrowed", "book."],
        description:
            "See due dates, renewal history and everything you have borrowed — all gathered on one page.",
        cta: { label: "My Borrows", href: "/my-borrows" },
        image: "/bannerImage/4.PNG",
        gallery: ["/bannerImage/3.png", "/bannerImage/4.PNG"],
    },
    {
        badge: "Add · Share · Discover",
        title: ["Anyone can", "grow the", "shelf."],
        description:
            "Got a book worth sharing? Add it in under a minute and let the whole community borrow it.",
        cta: { label: "Add a Book", href: "/books/add" },
        image: "/bannerImage/6.PNG",
        gallery: ["/bannerImage/5.PNG", "/bannerImage/6.PNG"],
    },
];

function BannerControls({
    cta,
    index,
    count,
}: {
    cta: BannerSlide["cta"];
    index: number;
    count: number;
}) {
    const { api, scrollPrev, scrollNext } = useCarousel();

    const navButtonClass =
        "size-11 touch-manipulation rounded-xl border-yellow-300 bg-yellow-400 text-slate-900 shadow-sm hover:bg-yellow-300 hover:text-slate-950 focus-visible:outline-yellow-300 sm:size-12";

    return (
        <div className="mt-9 flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
                href={cta.href}
                className={buttonVariants({
                    size: "lg",
                    className:
                        "h-12 rounded-xl bg-[#2f44f5] px-6 text-[15px] font-semibold text-white shadow-sm hover:bg-[#283ad9]",
                })}
            >
                {cta.label}
            </Link>

            <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Previous slide"
                className={cn(navButtonClass, "custom-prev")}
                onClick={scrollPrev}
            >
                <ArrowLeft className="size-5" aria-hidden="true" />
            </Button>

            <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Next slide"
                className={cn(navButtonClass, "custom-next")}
                onClick={scrollNext}
            >
                <ArrowRight className="size-5" aria-hidden="true" />
            </Button>

            <div className="ml-2 flex items-center gap-2">
                {Array.from({ length: count }).map((_, i) => (
                    <button
                        key={i}
                        type="button"
                        aria-label={`Go to slide ${i + 1}`}
                        aria-current={i === index}
                        onClick={() => api?.scrollTo(i)}
                        className={cn(
                            "h-1.5 rounded-full transition-all duration-300",
                            i === index
                                ? "w-5 bg-[#2f44f5]"
                                : "w-1.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500"
                        )}
                    />
                ))}
            </div>
        </div>
    );
}

const Banner = () => {
    const [api, setApi] = React.useState<CarouselApi>(undefined);
    const [index, setIndex] = React.useState(0);
    const pausedRef = React.useRef(false);

    // Keep the dots in sync with the active slide.
    React.useEffect(() => {
        if (!api) return;

        const onSelect = (emblaApi: CarouselApi) => {
            if (emblaApi) setIndex(emblaApi.selectedScrollSnap());
        };

        api.on("select", onSelect);
        api.on("reInit", onSelect);

        return () => {
            api.off("select", onSelect);
            api.off("reInit", onSelect);
        };
    }, [api]);

    // Auto-advance; paused while the banner is hovered or focused.
    React.useEffect(() => {
        if (!api) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        const id = window.setInterval(() => {
            if (pausedRef.current) return;
            api.scrollNext();
        }, 5000);

        return () => window.clearInterval(id);
    }, [api]);

    const pause = () => {
        pausedRef.current = true;
    };
    const resume = () => {
        pausedRef.current = false;
    };

    return (
        <section
            aria-label="Featured"
            className="w-full overflow-hidden bg-[#f7f8fa] dark:bg-slate-950"
            onMouseEnter={pause}
            onMouseLeave={resume}
            onFocusCapture={pause}
            onBlurCapture={resume}
        >
            <Carousel
                setApi={setApi}
                opts={{ loop: true, align: "start" }}
                className="w-full"
            >
                <CarouselContent className="-ml-0">
                    {slides.map((slide, slideIndex) => (
                        <CarouselItem key={slide.badge} className="pl-0">
                            <div className="relative h-[500px] w-full overflow-hidden bg-cover bg-center bg-no-repeat bg-slate-900 md:h-[500px] lg:h-[600px] xl:h-[700px]">
                                <Image
                                    src={slide.image}
                                    alt={`${slide.title.join(" ")} — BookNook library banner`}
                                    fill
                                    priority={slideIndex === 0}
                                    sizes="100vw"
                                    className={cn(
                                        "object-cover object-center",
                                        slide.mobileImage && "hidden md:block"
                                    )}
                                />
                                {slide.mobileImage ? (
                                    <Image
                                        src={slide.mobileImage}
                                        alt=""
                                        aria-hidden="true"
                                        fill
                                        priority={slideIndex === 0}
                                        sizes="100vw"
                                        className="object-cover object-center md:hidden"
                                    />
                                ) : null}

                                {/* Dark scrim keeps the copy readable over any photo. */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/35"
                                />

                                <div className="relative z-10 mx-auto flex h-full max-w-[1240px] flex-col justify-center px-6 py-10 lg:py-14">
                                    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                                        {/* Copy */}
                                        <div>
                                            <Badge
                                                variant="secondary"
                                                className="h-auto rounded-full bg-[#eef1fe] px-3.5 py-1.5 text-[13px] font-medium text-[#3b56f5] dark:bg-[#2f44f5]/15 dark:text-[#a9b4ff]"
                                            >
                                                {slide.badge}
                                            </Badge>

                                            <h1 className="mt-7 max-w-[560px] text-[2.6rem] leading-[1.06] font-extrabold tracking-[-0.025em] font-[family-name:var(--font-body)] text-white sm:text-[3.25rem] lg:text-[4rem] xl:text-[4.25rem]">
                                                {slide.title.map((line) => (
                                                    <span key={line} className="block">
                                                        {line}
                                                    </span>
                                                ))}
                                            </h1>

                                            <p className="mt-6 max-w-[520px] text-[1.0625rem] leading-[1.6] text-slate-200">
                                                {slide.description}
                                            </p>

                                            <BannerControls
                                                cta={slide.cta}
                                                index={index}
                                                count={slides.length}
                                            />
                                        </div>

                                        {/* Photo gallery — replaces the old illustrated book stack. */}
                                        <div className="relative hidden h-[440px] w-full lg:block xl:h-[500px]">
                                            <div className="absolute inset-y-0 left-0 w-[64%] overflow-hidden rounded-[24px] shadow-[0_18px_40px_-18px_rgba(15,23,42,0.55)] ring-1 ring-white/30">
                                                <Image
                                                    src={slide.gallery[0]}
                                                    alt={`${slide.title.join(" ")} — BookNook shelf photo`}
                                                    fill
                                                    priority={slideIndex === 0}
                                                    sizes="(min-width: 1024px) 40vw, 100vw"
                                                    className="object-cover object-center"
                                                />
                                            </div>
                                            <div className="absolute right-0 bottom-0 h-[72%] w-[54%] overflow-hidden rounded-[24px] shadow-[0_18px_40px_-18px_rgba(15,23,42,0.55)] ring-4 ring-white/80">
                                                <Image
                                                    src={slide.gallery[1]}
                                                    alt={`${slide.title.join(" ")} — second BookNook shelf photo`}
                                                    fill
                                                    sizes="(min-width: 1024px) 30vw, 100vw"
                                                    className="object-cover object-center"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
        </section>
    );
};

export default Banner;
