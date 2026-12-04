import dns from "node:dns";
import { GoogleGenAI } from "@google/genai";

// Node 20/22 on Windows can hang ~300s trying IPv6 first for googleapis.com.
dns.setDefaultResultOrder("ipv4first");

export const gemini = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 25000,
  },
});
