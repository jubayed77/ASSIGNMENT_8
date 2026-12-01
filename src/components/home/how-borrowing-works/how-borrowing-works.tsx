import React from "react";
import { cn } from "@/lib/utils";
import type { HowBorrowingWorksStep } from "@/types";

const steps: HowBorrowingWorksStep[] = [
  {
    title: "Find a book",
    description: "Browse the shelf and open any title to see its details.",
    tone: "bg-[#A9E5C7]",
  },
  {
    title: "Borrow it",
    description: "Confirm in one click. The book is yours for 7 days.",
    tone: "bg-[#F9C6A5]",
  },
  {
    title: "Return it",
    description: "Done reading? Return it from My Borrows.",
    tone: "bg-[#FBD95B]",
  },
];

export default function HowBorrowingWorks() {
  return (
    <section
      aria-labelledby="how-borrowing-works-heading"
      className="w-full bg-[#F7F8FA] px-4 pb-12 sm:px-6 md:pb-16 lg:px-10 dark:bg-slate-950"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        {/* Section header */}
        <p className="text-sm font-medium text-[#3B4EF5] dark:text-[#a9b4ff]">
          Simple steps
        </p>
        <h2
          id="how-borrowing-works-heading"
          style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
          className="mt-1 text-[34px] leading-none font-extrabold tracking-[-0.035em] text-[#131B3F] sm:text-[40px] dark:text-white"
        >
          How borrowing works
        </h2>

        {/* Steps */}
        <ol className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className={cn(
                "flex min-h-[220px] flex-col rounded-2xl p-7 sm:min-h-[240px] sm:p-8",
                step.tone
              )}
            >
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#131B3F] text-lg font-bold text-white">
                {index + 1}
              </span>

              <h3
                style={{ fontFamily: "var(--font-body), Inter, sans-serif" }}
                className="mt-7 text-xl leading-snug font-bold text-[#131B3F]"
              >
                {step.title}
              </h3>
              <p className="mt-2 max-w-[300px] text-[15px] leading-relaxed text-slate-700">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
