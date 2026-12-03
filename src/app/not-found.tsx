import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "404 - Page Not Found",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-1 flex-col items-center justify-center gap-6 bg-background px-4 py-12 text-center text-foreground sm:px-6">
      <h1 className="text-6xl font-bold tracking-tight sm:text-8xl md:text-9xl">
        404
      </h1>
      <p lang="bn" className="text-base text-muted-foreground sm:text-lg">
        দুঃখিত, পেজটি খুঁজে পাওয়া যায়নি
      </p>
      <Button render={<Link href="/" />} nativeButton={false} size="lg">
        Back to home
      </Button>
    </main>
  );
}
