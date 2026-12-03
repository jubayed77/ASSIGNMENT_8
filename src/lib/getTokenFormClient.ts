
import { authClient } from "./auth-client";

const getTokenFormClient = async (): Promise<string | null> => {
  try {

    const { data, error } = await authClient.token();

    if (error) {
      console.error("[getTokenFormClient] /api/auth/token error:", error);
      return null;
    }

    const token = data?.token;
    if (!token) {
      return null;
    }

    return token;
  } catch (error) {

    console.error("[getTokenFormClient] Failed to fetch JWT:", error);
    return null;
  }
};

export default getTokenFormClient;
