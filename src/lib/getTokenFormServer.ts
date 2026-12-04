
import { headers } from "next/headers";

import { auth } from "./auth";

const getTokenFormServer = async (): Promise<string | null> => {
  try {

    const jwtToken = await auth.api.getToken({
      headers: await headers(),
    });

    
    return jwtToken?.token ?? null;
  } catch (error) {

    console.error("[getTokenFormServer] Failed to issue JWT:", error);
    return null;
  }
};

export default getTokenFormServer;
