import { env } from "../config/env";

const ADMITAD_API_BASE = "https://api.admitad.com";

type AdmitadToken = {
  access_token: string;
  expires_in: number;
  token_type: string;
};

type AdmitadCoupon = {
  id: number;
  name: string;
  short_name?: string;
  description?: string;
  discount?: string;
  image?: string;
  goto_link?: string;
  frameset_link?: string;
  promocode?: string;
  species?: string;
  status?: string;
  rating?: string;
  campaign?: {
    id: number;
    name: string;
    site_url?: string;
  };
  date_start?: string;
  date_end?: string | null;
  regions?: string[];
};

type AdmitadProgram = {
  id: number;
  name: string;
  site_url?: string;
  image?: string;
  rating?: string;
  status?: string;
  connection_status?: string;
  connected?: boolean;
  allow_deeplink?: boolean;
  show_products_links?: boolean;
  products_csv_link?: string;
  products_xml_link?: string;
  gotolink?: string;
  feeds_info?: Array<{
    name: string;
    csv_link?: string;
    xml_link?: string;
    admitad_last_update?: string;
    advertiser_last_update?: string;
  }>;
};

type AdmitadList<T> = {
  results: T[];
  _meta?: {
    count: number;
    limit: number;
    offset: number;
  };
};

type AdmitadFeedProduct = {
  id: string;
  title: string;
  price?: string;
  currency?: string;
  image?: string;
  url?: string;
  category?: string;
  vendor?: string;
  sourceProgram: string;
};

let cachedToken: { token: string; expiresAt: number } | null = null;

function getBasicHeader() {
  if (env.ADMITAD_BASE_HEADER) {
    return env.ADMITAD_BASE_HEADER;
  }

  if (!env.ADMITAD_CLIENT_ID || !env.ADMITAD_CLIENT_SECRET) {
    return null;
  }

  return Buffer.from(`${env.ADMITAD_CLIENT_ID}:${env.ADMITAD_CLIENT_SECRET}`).toString("base64");
}

export function admitadIsConfigured() {
  return Boolean(env.ADMITAD_CLIENT_ID && (env.ADMITAD_CLIENT_SECRET || env.ADMITAD_BASE_HEADER));
}

async function getAccessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }

  if (!env.ADMITAD_CLIENT_ID) {
    throw new Error("ADMITAD_CLIENT_ID is missing");
  }

  const basicHeader = getBasicHeader();
  if (!basicHeader) {
    throw new Error("ADMITAD_CLIENT_SECRET or ADMITAD_BASE_HEADER is missing");
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: env.ADMITAD_CLIENT_ID,
    scope: env.ADMITAD_SCOPES
  });

  const response = await fetch(`${ADMITAD_API_BASE}/token/`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicHeader}`,
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
    },
    body
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Admitad token request failed with ${response.status}: ${details.slice(0, 240)}`);
  }

  const token = (await response.json()) as AdmitadToken;
  cachedToken = {
    token: token.access_token,
    expiresAt: Date.now() + Math.max(token.expires_in - 300, 60) * 1000
  };

  return cachedToken.token;
}

async function admitadGet<T>(path: string, params: Record<string, string | number | boolean | undefined>) {
  const token = await getAccessToken();
  const url = new URL(path, ADMITAD_API_BASE);

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    }
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Admitad API request failed with ${response.status}: ${details.slice(0, 240)}`);
  }

  return (await response.json()) as T;
}

function normalizeImage(image?: string) {
  if (!image) {
    return undefined;
  }

  return image.startsWith("//") ? `https:${image}` : image;
}

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === "\"" && next === "\"") {
      current += "\"";
      index += 1;
    } else if (char === "\"") {
      inQuotes = !inQuotes;
    } else if (char === ";" && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  cells.push(current);
  return cells.map((cell) => cell.trim());
}

function pick(row: Record<string, string>, names: string[]) {
  for (const name of names) {
    const value = row[name] ?? row[name.toLowerCase()] ?? row[name.toUpperCase()];
    if (value) {
      return value;
    }
  }

  return undefined;
}

async function fetchFeedSample(program: {
  name: string;
  productFeedCsv?: string | null;
  feeds: Array<{ csv_link?: string }>;
}, limit: number) {
  const feedUrl = program.productFeedCsv ?? program.feeds.find((feed) => feed.csv_link)?.csv_link;

  if (!feedUrl) {
    return [];
  }

  const response = await fetch(feedUrl, {
    headers: {
      Accept: "text/csv,*/*"
    }
  });

  if (!response.ok) {
    return [];
  }

  const reader = response.body?.getReader();
  if (!reader) {
    return [];
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let headers: string[] | null = null;
  const products: AdmitadFeedProduct[] = [];

  while (products.length < limit) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.trim()) {
        continue;
      }

      if (!headers) {
        headers = parseCsvLine(line).map((header) => header.trim());
        continue;
      }

      const values = parseCsvLine(line);
      const row = Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
      const title = pick(row, ["name", "title", "product_name", "model"]);

      if (!title) {
        continue;
      }

      products.push({
        id: pick(row, ["id", "product_id", "offer_id", "sku"]) ?? `${program.name}-${products.length}`,
        title,
        price: pick(row, ["price", "price_old", "current_price"]),
        currency: pick(row, ["currency", "currencyId"]),
        image: normalizeImage(pick(row, ["picture", "image", "image_url", "picture_url"])),
        url: pick(row, ["url", "link", "deeplink", "vendor_url"]),
        category: pick(row, ["category", "category_name", "typePrefix"]),
        vendor: pick(row, ["vendor", "brand", "manufacturer"]),
        sourceProgram: program.name
      });

      if (products.length >= limit) {
        break;
      }
    }
  }

  await reader.cancel().catch(() => undefined);
  return products;
}

export async function getAdmitadDeals(options: { limit?: number; region?: string; search?: string }) {
  if (!admitadIsConfigured()) {
    return {
      configured: false,
      source: "admitad",
      deals: [],
      message: "Admitad credentials are not configured."
    };
  }

  const limit = Math.min(Math.max(options.limit ?? 8, 1), 50);
  const region = options.region ?? env.ADMITAD_DEFAULT_REGION;
  const response = await admitadGet<AdmitadList<AdmitadCoupon>>("/coupons/", {
    limit,
    region,
    language: env.ADMITAD_DEFAULT_LANGUAGE,
    search: options.search,
    has_affiliate_link: true,
    order_by: "-rating"
  });

  const deals = response.results.map((coupon) => ({
    id: String(coupon.id),
    title: coupon.name || coupon.short_name || "Admitad deal",
    description: coupon.description ?? coupon.discount ?? "Live Admitad offer",
    discount: coupon.discount,
    couponCode: coupon.promocode,
    store: coupon.campaign?.name ?? "Admitad partner",
    campaignId: coupon.campaign?.id,
    image: normalizeImage(coupon.image),
    affiliateUrl: coupon.goto_link ?? coupon.frameset_link ?? coupon.campaign?.site_url,
    status: coupon.status,
    type: coupon.species,
    startsAt: coupon.date_start,
    endsAt: coupon.date_end,
    regions: coupon.regions ?? []
  }));

  return {
    configured: true,
    source: "admitad",
    deals,
    meta: response._meta,
    message:
      deals.length > 0
        ? "Live Admitad coupons loaded."
        : "Admitad responded, but no live coupons matched this region/search."
  };
}

type ProgramConnectionStatus = "active" | "pending" | "declined";

async function getAdmitadListWithFallback<T>(
  primaryPath: string,
  fallbackPath: string,
  params: Record<string, string | number | boolean | undefined>
) {
  try {
    return await admitadGet<T>(primaryPath, params);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";

    if (!message.includes("failed with 404")) {
      throw error;
    }

    return admitadGet<T>(fallbackPath, params);
  }
}

export async function getAdmitadPrograms(options: {
  limit?: number;
  productsOnly?: boolean;
  status?: ProgramConnectionStatus;
}) {
  if (!admitadIsConfigured()) {
    return {
      configured: false,
      source: "admitad",
      programs: [],
      message: "Admitad credentials are not configured."
    };
  }

  const limit = Math.min(Math.max(options.limit ?? 20, 1), 100);
  const websiteId = env.ADMITAD_WEBSITE_ID;
  const params = {
    limit,
    language: env.ADMITAD_DEFAULT_LANGUAGE,
    has_tool: options.productsOnly ? "products" : undefined,
    connection_status: websiteId ? options.status : undefined,
    website: !websiteId ? undefined : websiteId
  };
  const response = websiteId
    ? await getAdmitadListWithFallback<AdmitadList<AdmitadProgram>>(
        `/advcampaigns/website/${websiteId}/`,
        "/advcampaigns/",
        params
      )
    : await admitadGet<AdmitadList<AdmitadProgram>>("/advcampaigns/", params);

  const programs = response.results.map((program) => ({
    id: String(program.id),
    name: program.name,
    siteUrl: program.site_url,
    image: normalizeImage(program.image),
    rating: program.rating,
    status: program.connection_status ?? program.status,
    connected: program.connected,
    allowDeeplink: program.allow_deeplink,
    hasProductFeeds: Boolean(program.show_products_links || program.products_csv_link || program.feeds_info?.length),
    productFeedCsv: program.products_csv_link,
    productFeedXml: program.products_xml_link,
    defaultAffiliateUrl: program.gotolink,
    feeds: program.feeds_info ?? []
  }));

  return {
    configured: true,
    source: "admitad",
    websiteId: websiteId || null,
    programs,
    meta: response._meta,
    message: websiteId
      ? "Live Admitad website programs loaded."
      : "Live Admitad public programs loaded. Add ADMITAD_WEBSITE_ID for joined ad-space feeds."
  };
}

export async function getAdmitadProducts(options: { limit?: number }) {
  const limit = Math.min(Math.max(options.limit ?? 12, 1), 40);
  const programsResponse = await getAdmitadPrograms({ limit: 100, productsOnly: true });
  const productPrograms = programsResponse.programs.filter(
    (program) => program.status === "active" && program.hasProductFeeds
  );
  const fallbackPrograms = programsResponse.programs.filter((program) => program.hasProductFeeds);
  const programs = productPrograms.length > 0 ? productPrograms : fallbackPrograms;
  const products: AdmitadFeedProduct[] = [];

  for (const program of programs) {
    if (products.length >= limit) {
      break;
    }

    const sample = await fetchFeedSample(program, limit - products.length);
    products.push(...sample);
  }

  return {
    configured: true,
    source: "admitad",
    websiteId: env.ADMITAD_WEBSITE_ID || null,
    products,
    programsChecked: programs.length,
    message:
      products.length > 0
        ? "Live Admitad product feed sample loaded."
        : "Product-feed programs are visible, but no feed rows could be read yet. Pending programs may need advertiser approval."
  };
}
