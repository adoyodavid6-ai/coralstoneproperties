import "server-only";
import { headers } from "next/headers";
import { checkAdminHeader } from "./basicAuth";

/** Call first in every admin server action, so each one checks access itself. */
export async function assertAdmin(): Promise<void> {
  if (checkAdminHeader((await headers()).get("authorization")) !== "ok") {
    throw new Error("Admin access is required.");
  }
}
