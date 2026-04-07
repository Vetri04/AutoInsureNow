// ============================================================
// AutoInsureNow — Quote Engine
// ============================================================
// Pluggable provider architecture: mock | EverQuote | MediaAlpha
// Each provider implements the QuoteProvider interface below.

export interface QuoteRequest {
  zip: string;
  age: number;
  vehicleYear: number;
  vehicleMake?: string;
  vehicleModel?: string;
  coverage: "full" | "liability" | "minimum";
  gender?: "M" | "F" | "X";
  maritalStatus?: "single" | "married";
  creditTier?: "excellent" | "good" | "fair" | "poor";
  accidentsLast3Yrs?: number;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
}

export interface Quote {
  carrier: string;
  logo?: string;
  monthly: number;
  annual: number;
  deductible: number;
  coverageType: string;
  rating: number; // 1-5
  highlights: string[];
  applyUrl?: string;
  bestDeal?: boolean;
}

export interface QuoteProvider {
  name: string;
  getQuotes(req: QuoteRequest): Promise<Quote[]>;
}

// ------------------------------------------------------------
// MOCK PROVIDER — realistic pricing algorithm for dev/preview
// ------------------------------------------------------------
class MockProvider implements QuoteProvider {
  name = "mock";

  async getQuotes(req: QuoteRequest): Promise<Quote[]> {
    // Base rate per state tier (rough national avg ~$150/mo full coverage)
    const stateTier = this.zipTier(req.zip);
    const ageFactor = this.ageFactor(req.age);
    const vehicleFactor = Math.max(0.85, 1 - (2026 - req.vehicleYear) * 0.02);
    const coverageFactor =
      req.coverage === "full" ? 1 : req.coverage === "liability" ? 0.65 : 0.45;

    const base = 150 * stateTier * ageFactor * vehicleFactor * coverageFactor;

    const carriers: Array<[string, number, number, string[]]> = [
      ["Shell-Saver Direct", 0.82, 5, ["Lowest rate", "Accident forgiveness", "Free roadside"]],
      ["GEICO", 0.94, 5, ["A+ rated", "24/7 claims", "Military discount"]],
      ["Progressive", 0.99, 4, ["Name Your Price", "Snapshot discount"]],
      ["State Farm", 1.08, 5, ["Largest network", "Bundling discount"]],
      ["Allstate", 1.16, 4, ["Drivewise rewards", "New car replacement"]],
      ["Liberty Mutual", 1.13, 4, ["12-month rate lock", "Better Car Replacement"]],
      ["Nationwide", 1.05, 4, ["Vanishing deductible", "Accident forgiveness"]],
      ["Farmers", 1.11, 4, ["Signal app discount", "Customized coverage"]],
    ];

    const quotes: Quote[] = carriers.map(([carrier, mult, rating, highlights], i) => {
      const monthly = Math.round(base * mult);
      return {
        carrier,
        monthly,
        annual: monthly * 12,
        deductible: 500,
        coverageType:
          req.coverage === "full" ? "Full Coverage" : req.coverage === "liability" ? "Liability" : "State Minimum",
        rating,
        highlights,
        bestDeal: i === 0,
        applyUrl: "#",
      };
    });

    // Simulate network latency
    await new Promise((r) => setTimeout(r, 400));
    return quotes.sort((a, b) => a.monthly - b.monthly);
  }

  private zipTier(zip: string): number {
    const z = parseInt(zip.slice(0, 1) || "5", 10);
    // Rough cost-of-insurance by region
    const tiers: Record<number, number> = {
      0: 1.05, 1: 1.15, 2: 1.0, 3: 0.95, 4: 0.9,
      5: 0.92, 6: 0.95, 7: 1.0, 8: 1.02, 9: 1.25,
    };
    return tiers[z] ?? 1.0;
  }
  private ageFactor(age: number): number {
    if (age < 25) return 1.6;
    if (age < 30) return 1.2;
    if (age < 65) return 1.0;
    return 1.15;
  }
}

// ------------------------------------------------------------
// EVERQUOTE PROVIDER — real lead-generation API
// Docs: https://www.everquotepro.com/publisher
// ------------------------------------------------------------
class EverQuoteProvider implements QuoteProvider {
  name = "everquote";
  async getQuotes(req: QuoteRequest): Promise<Quote[]> {
    const key = process.env.EVERQUOTE_API_KEY;
    const pubId = process.env.EVERQUOTE_PUBLISHER_ID;
    const endpoint =
      process.env.EVERQUOTE_ENDPOINT || "https://leads.everquote.com/api/v1/quote";

    if (!key || !pubId) {
      throw new Error(
        "EverQuote API credentials missing. Set EVERQUOTE_API_KEY and EVERQUOTE_PUBLISHER_ID."
      );
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        publisher_id: pubId,
        vertical: "auto",
        zip: req.zip,
        age: req.age,
        vehicle_year: req.vehicleYear,
        vehicle_make: req.vehicleMake,
        vehicle_model: req.vehicleModel,
        coverage: req.coverage,
        first_name: req.firstName,
        last_name: req.lastName,
        email: req.email,
        phone: req.phone,
      }),
    });

    if (!res.ok) {
      throw new Error(`EverQuote API error: ${res.status} ${await res.text()}`);
    }
    const data = await res.json();

    // Normalize EverQuote response → Quote[]
    return (data.quotes || []).map((q: any, i: number) => ({
      carrier: q.carrier_name,
      monthly: Math.round(q.monthly_premium),
      annual: Math.round(q.monthly_premium * 12),
      deductible: q.deductible || 500,
      coverageType: q.coverage_type || "Full Coverage",
      rating: q.carrier_rating || 4,
      highlights: q.features || [],
      applyUrl: q.redirect_url,
      bestDeal: i === 0,
    }));
  }
}

// ------------------------------------------------------------
// MEDIAALPHA PROVIDER — real-time quote marketplace
// Docs: https://www.mediaalpha.com/
// ------------------------------------------------------------
class MediaAlphaProvider implements QuoteProvider {
  name = "mediaalpha";
  async getQuotes(req: QuoteRequest): Promise<Quote[]> {
    const placement = process.env.MEDIAALPHA_PLACEMENT_ID;
    const key = process.env.MEDIAALPHA_API_KEY;
    const endpoint =
      process.env.MEDIAALPHA_ENDPOINT || "https://insurance.mediaalpha.com/serve";

    if (!placement || !key) {
      throw new Error(
        "MediaAlpha credentials missing. Set MEDIAALPHA_PLACEMENT_ID and MEDIAALPHA_API_KEY."
      );
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": key,
      },
      body: JSON.stringify({
        placement_id: placement,
        consumer: {
          zip: req.zip,
          age: req.age,
          gender: req.gender,
          marital_status: req.maritalStatus,
          credit_tier: req.creditTier,
        },
        vehicle: {
          year: req.vehicleYear,
          make: req.vehicleMake,
          model: req.vehicleModel,
        },
        coverage_level: req.coverage,
      }),
    });

    if (!res.ok) {
      throw new Error(`MediaAlpha API error: ${res.status} ${await res.text()}`);
    }
    const data = await res.json();

    return (data.listings || []).map((l: any, i: number) => ({
      carrier: l.advertiser_name,
      monthly: Math.round(l.monthly_rate),
      annual: Math.round(l.monthly_rate * 12),
      deductible: l.deductible || 500,
      coverageType: l.coverage || "Full Coverage",
      rating: l.rating || 4,
      highlights: l.highlights || [],
      applyUrl: l.click_url,
      bestDeal: i === 0,
    }));
  }
}

// ------------------------------------------------------------
// Provider factory
// ------------------------------------------------------------
export function getProvider(): QuoteProvider {
  const p = (process.env.QUOTE_PROVIDER || "mock").toLowerCase();
  switch (p) {
    case "everquote":
      return new EverQuoteProvider();
    case "mediaalpha":
      return new MediaAlphaProvider();
    default:
      return new MockProvider();
  }
}

// Optional: forward lead to CRM / Zapier / Make webhook
export async function forwardLead(req: QuoteRequest, quotes: Quote[]) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lead: req,
        topQuote: quotes[0],
        timestamp: new Date().toISOString(),
      }),
    });
  } catch (err) {
    console.error("Lead forward failed:", err);
  }
}
