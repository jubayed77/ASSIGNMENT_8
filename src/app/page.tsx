import BannerPage from "@/components/home/banner/banner";
import HowBorrowingWorks from "@/components/home/how-borrowing-works/how-borrowing-works";
import NewArrivals from "@/components/home/new-arrivals/new-arrivals";
import TopBooks from "@/components/home/top-books/top-books";
import React from "react";

const page = () => {
  return (
    <div>
      <BannerPage />
      <TopBooks />
      <NewArrivals />
      <HowBorrowingWorks />
    </div>
  );
};

export default page;
