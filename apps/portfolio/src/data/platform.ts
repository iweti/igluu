const webSiteUrl = import.meta.env.WEB_SITE_URL;
const platformUrl = import.meta.env.PLATFORM_URL || webSiteUrl;
const webOrigin = webSiteUrl ? new URL(webSiteUrl).origin : "";
const companyUrls = new Map<string, string | undefined>([
  ["studio-aurora", import.meta.env.STUDIO_AURORA_URL],
  ["aurora-jardins", import.meta.env.AURORA_JARDINS_URL],
]);

export const bookingHref = platformUrl ? new URL("/agendamento", platformUrl).href : "/agendamento";

export function websiteHref(slug: string) {
  const companyUrl = companyUrls.get(slug);
  if (companyUrl) return new URL("/", companyUrl).href;
  return `${webOrigin}/empresas/${slug}`;
}
