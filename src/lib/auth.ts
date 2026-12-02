
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter"
// import { Library } from "lucide-react";

const client = new MongoClient(process.env.MONGODB_URL as string);
const db = client.db("BookLibrary");

export const auth = betterAuth({

  emailAndPassword: {
    enabled: true,
  },

  // Optional username stored on each user. Used (together with name + email)
  // to decide which added books belong to that user. See `@/lib/user-identity`.
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
