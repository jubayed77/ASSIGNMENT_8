
import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

import type { AuthRouteContext, AuthRouteParams } from "@/types";

export type { AuthRouteContext, AuthRouteParams };

export const { POST, GET } = toNextJsHandler(auth);
