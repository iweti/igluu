const webSiteUrl = import.meta.env.WEB_SITE_URL;
export const webOrigin = webSiteUrl ? new URL(webSiteUrl).origin : "";

export const bookingHref = `${webOrigin}/agendamento`;

export function websiteHref(slug: string) {
  return `${webOrigin}/empresas/${slug}`;
}
