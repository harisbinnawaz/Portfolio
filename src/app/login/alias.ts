"use server";

import { createHash } from "node:crypto";
import { getProfile } from "@/lib/data/fetch";

// Only resolve the approved pair. Editing the public contact must never
// redirect a username login to another account. Direct email login remains available.
// This is an alias, not authentication. Supabase still verifies the password and role.
const aliasPin =
  "123dea20d7ac54b4a12754148106c907296d3e67fbc9a5850f0ee006b432abdb";

export async function resolveAlias(name: string) {
  if (typeof name !== "string" || !/^[a-z0-9_-]{1,64}$/i.test(name))
    return null;
  const email = (await getProfile()).contact_email.trim().toLowerCase();
  const pair = createHash("sha256")
    .update(name.toLowerCase() + "\n" + email)
    .digest("hex");
  return pair === aliasPin ? email : null;
}
