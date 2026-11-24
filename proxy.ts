import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Skip Next internals and files with an extension (images, fonts, favicon, robots.txt).
  matcher: "/((?!_next|_vercel|admin(?:/|$)|api(?:/|$)|.*\\..*).*)",
};
