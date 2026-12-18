/** Name of the admin session cookie (kept apart from session.ts so proxy.ts can read it cheaply). */
// __Host- prefix: cookie is only accepted over HTTPS, for this exact host, path "/"
export const SESSION_COOKIE: string =
  process.env.NODE_ENV === "production"
    ? "__Host-admin_session"
    : "admin_session";
