"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { toast } from "react-hot-toast";
import { User, LogOut } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

import { authClient } from "@/lib/auth-client";

import type { UserMenuProps } from "@/types";

export default function UserMenu(_props?: UserMenuProps) {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const user = session?.user;

  if (!user) return null;

  const handleLogout = async () => {
    try {
      const { error } = await authClient.signOut();
      if (error) throw new Error(error.message || "Failed to log out");
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Failed to log out");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="relative h-11 min-h-11 rounded-full px-2 flex items-center gap-2 hover:bg-slate-100 focus-visible:ring-0"
          />
        }
      >
        <Avatar className="h-8 w-8 border border-gray-200">
          <AvatarImage src={user.image || ""} alt={user.name || "User"} />
          <AvatarFallback className="bg-blue-100 text-blue-600 font-medium">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </AvatarFallback>
        </Avatar>
        <span className="max-w-[10rem] truncate text-sm font-medium text-slate-700 hidden md:block">
          {user.name}
        </span>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56 max-w-[calc(100vw-2rem)]" align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1 min-w-0">
            <p className="text-sm font-medium leading-none text-slate-900 truncate">
              {user.name}
            </p>
            <p className="text-xs leading-none text-slate-500 truncate">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          className="cursor-pointer"
          nativeButton={false}
          render={<Link href="/profile" className="w-full flex items-center" />}
        >
          <User className="mr-2 h-4 w-4 text-slate-500" />
          <span>My Profile</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleLogout}
          className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
