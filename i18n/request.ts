import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  // Long-form policy text is rendered on the server, outside the client provider.
  const { RefundPolicy: _refundPolicy, ...messages } = (
    await import(`../messages/${locale}.json`)
  ).default;
  return { locale, messages };
});
