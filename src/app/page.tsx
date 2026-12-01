import type { HomePageProps } from "@/types";
import BannerPage from "@/components/home/banner/banner";
import HowBorrowingWorks from "@/components/home/how-borrowing-works/how-borrowing-works";
import NewArrivals from "@/components/home/new-arrivals/new-arrivals";
import TopBooks from "@/components/home/top-books/top-books";

export default function HomePage(_props: HomePageProps) {
  return (
    <div>
      <BannerPage />
      <TopBooks />
      <NewArrivals />
      <HowBorrowingWorks />
    </div>
  );
}
