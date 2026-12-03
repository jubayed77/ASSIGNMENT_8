
import { headers } from "next/headers";

import { auth } from "./auth";

const getTokenFormServer = async (): Promise<string | null> => {
  try {

    const jwtToken = await auth.api.getToken({
      headers: await headers(),
    });

    const token = jwtToken?.token;
    if (!token) {
      return null;
    }

    return token;
  } catch (error) {

    console.error("[getTokenFormServer] Failed to issue JWT:", error);
    return null;
  }
};

export default getTokenFormServer;
