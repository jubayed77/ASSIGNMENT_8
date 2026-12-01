import { auth } from "@/lib/auth"; // path to your auth file
import { toNextJsHandler } from "better-auth/next-js";
import type { AuthRouteContext, AuthRouteParams } from "@/types";

// Next.js route-handler context for `/api/auth/[...all]`.
export type { AuthRouteContext, AuthRouteParams };

export const { POST, GET } = toNextJsHandler(auth);
