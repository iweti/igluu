const webSiteUrl = import.meta.env.WEB_SITE_URL;
export const webOrigin = webSiteUrl
  ? new URL(webSiteUrl).origin
  : import.meta.env.DEV
    ? "http://127.0.0.1:4200"
    : "";

export const bookingHref = `${webOrigin}/agendamento/`;

export function websiteHref(slug: string) {
  return `${webOrigin}/empresas/${slug}/`;
}
