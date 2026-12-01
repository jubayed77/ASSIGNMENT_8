"use client";

import { Toaster } from "react-hot-toast";
import type { ToastProviderProps } from "@/types";

/** Mounts react-hot-toast globally so `toast()` calls actually render. */
export default function ToastProvider(_props?: ToastProviderProps) {
    return (
        <Toaster
            position="bottom-center"
            toastOptions={{
                duration: 4000,
                style: {
                    borderRadius: "12px",
                    background: "#0f172a",
                    color: "#f8fafc",
                    fontSize: "14px",
                    fontWeight: 500,
                    boxShadow:
                        "0 10px 30px -12px rgba(15, 23, 42, 0.45)",
                },
                success: {
                    iconTheme: { primary: "#10b981", secondary: "#f8fafc" },
                },
                error: {
                    iconTheme: { primary: "#ef4444", secondary: "#f8fafc" },
                },
            }}
        />
    );
}
