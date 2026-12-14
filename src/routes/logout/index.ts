import type { RequestHandler } from "@builder.io/qwik-city";

// Logout: clear the login cookie and always go to the home page (which shows
// the login gate) — whatever page the button was pressed on. A plain form POST
// to this address, so it works the same from every page (incl. /checkout/).
const logout: RequestHandler = async ({ cookie, redirect, headers }) => {
  cookie.delete("mnk_auth", { path: "/" });
  // Local dev skips the password; this flag makes the gate show after a logout.
  if (import.meta.env.DEV) cookie.set("mnk_dev_out", "1", { path: "/" });
  headers.set("Cache-Control", "no-store");
  throw redirect(303, "/");
};
export const onPost = logout;
export const onGet = logout;
