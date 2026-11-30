
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import {mongodbAdapter} from "@better-auth/mongo-adapter"
// import { Library } from "lucide-react";

const client = new MongoClient(process.env.MONGODB_URL as string);
const db = client.db("BookLibrary");

export const auth = betterAuth({
  database:mongodbAdapter(db,{
    client
  }),
  emailAndPassword: { 
    enabled: true, 
  }, 
  socialProviders: { 
    github: { 
      clientId: process.env.GITHUB_CLIENT_ID as string, 
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string, 
    }, 
  }, 
});
