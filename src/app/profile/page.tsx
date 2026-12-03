
import { Suspense } from "react";

import ProfileClient from "@/components/profile/ProfileClient";

import { getCurrentUser } from "@/lib/session";

import type { ProfilePageProps } from "@/types";

export const dynamic = "force-dynamic";

function ProfileLoading() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <p className="text-sm text-slate-500 dark:text-slate-400">Loading profile...</p>
    </main>
  );
}

async function ProfileWithUser() {
  const user = await getCurrentUser();

  return (
    <ProfileClient
      initialUser={
        user
          ? { name: user.name, email: user.email, image: user.image }
          : null
      }
    />
  );
}

export default function ProfilePage(_props: ProfilePageProps) {
  return (
    <Suspense fallback={<ProfileLoading />}>
      <ProfileWithUser />
    </Suspense>
  );
}
