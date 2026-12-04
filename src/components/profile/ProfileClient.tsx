"use client";

import { useState, type FormEvent } from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { LogOut } from "lucide-react";
import { toast } from "react-hot-toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { authClient } from "@/lib/auth-client";

export type ProfileUser = {
  name: string;
  email: string;
  image: string;
};

type ProfileClientProps = {
  initialUser: ProfileUser | null;
};

export default function ProfileClient({ initialUser }: ProfileClientProps) {
  const router = useRouter();

  const [user, setUser] = useState<ProfileUser | null>(initialUser);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");

  if (!user) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            You need to log in to view your profile.
          </p>
          <Button
            className="mt-6 w-full bg-indigo-600 text-white hover:bg-indigo-700 sm:w-auto"
            nativeButton={false}
            render={<Link href="/login" />}
          >
            Go to Login
          </Button>
        </div>
      </main>
    );
  }

  const handleEdit = () => {
    setName(user.name || "");
    setImage(user.image || "");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setName(user.name || "");
    setImage(user.image || "");
    setIsEditing(false);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message || "Failed to log out");
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out");
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedImage = image.trim();

    if (!trimmedName) {
      toast.error("Name is required");
      return;
    }

    setIsSaving(true);
    try {
      const nameChanged = trimmedName !== (user.name ?? "").trim();

      const { error } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      });

      if (error) {
        toast.error(error.message || "Failed to update profile");
        return;
      }

      setUser((current) =>
        current
          ? { ...current, name: trimmedName, image: trimmedImage }
          : current
      );

      
      
      
      
      if (nameChanged) {
        let syncOk = false;
        let syncMessage = "";
        try {
          const syncRes = await fetch("/api/profile/rename", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: trimmedName }),
          });
          syncOk = syncRes.ok;
          if (!syncOk) {
            const data = (await syncRes.json().catch(() => null)) as { message?: string } | null;
            syncMessage = data?.message ?? "";
          }
        } catch {
          syncOk = false;
        }

        if (!syncOk) {
          toast.error(
            syncMessage
              ? `Profile name updated, but your books could not be synced: ${syncMessage}`
              : "Profile name updated, but your books could not be synced. Try again."
          );
          router.refresh();
          return;
        }
      }

      toast.success("Profile updated");
      setIsEditing(false);
      router.refresh();
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex flex-1 justify-center bg-slate-50 px-3 py-8 sm:px-4 sm:py-12 lg:px-6 dark:bg-slate-950">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-600 sm:text-sm dark:text-indigo-400">
              Account
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              My Profile
            </h1>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {!isEditing ? (
              <Button
                type="button"
                variant="outline"
                className="w-full border-slate-300 text-black hover:bg-slate-100 hover:text-black sm:w-auto dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={handleEdit}
              >
                Edit Profile
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="w-full border-slate-300 text-red-600 hover:bg-red-50 hover:text-red-700 sm:w-auto dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-500/10 dark:hover:text-red-300"
              onClick={handleLogout}
              disabled={isLoggingOut || isSaving}
            >
              <LogOut className="size-4" aria-hidden="true" />
              {isLoggingOut ? "Logging out..." : "Log out"}
            </Button>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 sm:mt-8 sm:gap-4">
          <Avatar className="size-14 shrink-0 border border-slate-200 sm:size-16 dark:border-slate-700">
            <AvatarImage src={(isEditing ? image : user.image) || ""} alt={user.name || "User"} />
            <AvatarFallback className="bg-indigo-100 text-indigo-600 text-base font-medium sm:text-lg dark:bg-indigo-950 dark:text-indigo-300">
              {(isEditing ? name : user.name)?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-900 sm:text-lg dark:text-white">
              {user.name}
            </p>
            <p className="break-all text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>

        {isEditing ? (

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 sm:mt-8">
            <div className="min-w-0">
              <Label htmlFor="profile-name" className="mb-1.5 text-slate-700 dark:text-slate-200">
                Name
              </Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder="Your name"
                required
              />
            </div>

            <div className="min-w-0">
              <Label htmlFor="profile-image" className="mb-1.5 text-slate-700 dark:text-slate-200">
                Profile Image URL
              </Label>
              <Input
                id="profile-image"
                value={image}
                onChange={(event) => setImage(event.target.value)}
                className="h-11 border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                placeholder="https://..."
              />
            </div>

            <div className="rounded-lg border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Email
              </p>
              <p className="mt-1 break-all text-sm text-slate-900 dark:text-white">
                {user.email || "Not provided"}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:gap-3">
              <Button
                type="submit"
                className="h-11 w-full bg-indigo-600 text-white hover:bg-indigo-700 sm:w-auto"
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full border-slate-300 text-black hover:bg-slate-100 hover:text-black sm:w-auto dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={handleCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : (

          <dl className="mt-6 space-y-4 sm:mt-8">
            <div className="rounded-lg border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Name
              </dt>
              <dd className="mt-1 break-words text-sm text-slate-900 dark:text-white">
                {user.name || "Not provided"}
              </dd>
            </div>
            <div className="rounded-lg border border-slate-200 p-3 sm:p-4 dark:border-slate-800">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Email
              </dt>
              <dd className="mt-1 break-all text-sm text-slate-900 dark:text-white">
                {user.email || "Not provided"}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </main>
  );
}
