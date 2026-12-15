const webSiteUrl = import.meta.env.WEB_SITE_URL;
const platformUrl = import.meta.env.PLATFORM_URL || webSiteUrl;
export const webOrigin = webSiteUrl ? new URL(webSiteUrl).origin : "";

export const bookingHref = platformUrl ? new URL("/agendamento", platformUrl).href : "/agendamento";

export function websiteHref(slug: string) {
  return `${webOrigin}/empresas/${slug}`;
}
