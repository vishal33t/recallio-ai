import dns from "node:dns";
import { createClient } from "@supabase/supabase-js";

// Avoid IPv6 DNS resolution hangs on Windows/Node 22 when signing/downloading.
dns.setDefaultResultOrder("ipv4first");

export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
