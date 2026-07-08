import crypto from "node:crypto";
import { env } from "../config/env";

type Network = "amazon" | "flipkart" | "croma" | "reliance" | "direct" | string;

function addParam(url: URL, key: string, value?: string) {
  if (value) {
    url.searchParams.set(key, value);
  }
}

export function buildSubId(productId: string | undefined, source: string) {
  const seed = `${productId ?? "unknown"}:${source}:${Date.now()}`;

  if (!env.DEFAULT_AFFILIATE_SUBID_SECRET) {
    return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 16);
  }

  return crypto
    .createHmac("sha256", env.DEFAULT_AFFILIATE_SUBID_SECRET)
    .update(seed)
    .digest("hex")
    .slice(0, 16);
}

export function buildAffiliateUrl(targetUrl: string, network: Network, productId?: string, source = "web") {
  const url = new URL(targetUrl);
  const subId = buildSubId(productId, source);

  switch (network) {
    case "amazon":
      addParam(url, "tag", env.AMAZON_AFFILIATE_TAG);
      addParam(url, "ascsubtag", subId);
      break;
    case "flipkart":
      addParam(url, "affid", env.FLIPKART_AFFILIATE_ID);
      addParam(url, "affExtParam1", subId);
      break;
    case "croma":
      addParam(url, "affiliate_id", env.CROMA_AFFILIATE_ID);
      addParam(url, "sub_id", subId);
      break;
    case "reliance":
      addParam(url, "affiliate_id", env.RELIANCE_DIGITAL_AFFILIATE_ID);
      addParam(url, "sub_id", subId);
      break;
    default:
      addParam(url, "sub_id", subId);
      break;
  }

  addParam(url, "utm_source", "smartcart_ai");
  addParam(url, "utm_medium", "affiliate");
  addParam(url, "utm_campaign", source);

  return {
    trackedUrl: url.toString(),
    subId
  };
}
