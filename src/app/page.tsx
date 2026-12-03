
import { Suspense } from "react";

import type { HomePageProps } from "@/types";

import BannerPage from "@/components/home/banner/banner";
import HowBorrowingWorks from "@/components/home/how-borrowing-works/how-borrowing-works";
import NewArrivals, {
  NewArrivalsSkeleton,
} from "@/components/home/new-arrivals/new-arrivals";
import TopBooks, {
  TopBooksSkeleton,
} from "@/components/home/top-books/top-books";

export const dynamic = "force-dynamic";

export default function HomePage(_props: HomePageProps) {
  return (
    <div className="w-full">

      <BannerPage />

      <Suspense fallback={<TopBooksSkeleton />}>
        <TopBooks />
      </Suspense>

      <Suspense fallback={<NewArrivalsSkeleton />}>
        <NewArrivals />
      </Suspense>

      <HowBorrowingWorks />
    </div>
  );
}
