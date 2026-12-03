"use client";

import type { ReactNode } from "react";

type ReloadButtonProps = {
  className?: string;
  children?: ReactNode;
};

const baseClass = "inline-flex min-h-11 items-center justify-center";

export default function ReloadButton({
  className,
  children = "Try again",
}: ReloadButtonProps) {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className={[baseClass, className].filter(Boolean).join(" ")}
    >
      {children}
    </button>
  );
}
