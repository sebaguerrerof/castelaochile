// Browser-safe consent helpers: no validation library, so the public pages do not download it.
export const analyticsConsentCookie = "castelao_analytics_consent";
export const analyticsConsentEvent = "castelao:analytics-consent";

export function readAnalyticsConsent(cookieHeader: string): "accepted" | "rejected" | null {
  const value = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${analyticsConsentCookie}=`))?.slice(analyticsConsentCookie.length + 1);
  return value === "accepted" || value === "rejected" ? value : null;
}
