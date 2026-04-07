import { NextRequest, NextResponse } from "next/server";
import { getProvider, forwardLead, QuoteRequest } from "@/lib/quoteEngine";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as QuoteRequest;

    // --- Validation ---
    if (!body.zip || !/^\d{5}$/.test(body.zip)) {
      return NextResponse.json({ error: "Valid 5-digit ZIP required" }, { status: 400 });
    }
    if (!body.age || body.age < 16 || body.age > 100) {
      return NextResponse.json({ error: "Valid age (16-100) required" }, { status: 400 });
    }
    if (!body.vehicleYear || body.vehicleYear < 1980 || body.vehicleYear > 2027) {
      return NextResponse.json({ error: "Valid vehicle year required" }, { status: 400 });
    }
    if (!["full", "liability", "minimum"].includes(body.coverage)) {
      return NextResponse.json({ error: "Invalid coverage type" }, { status: 400 });
    }

    // --- Get quotes from configured provider ---
    const provider = getProvider();
    const quotes = await provider.getQuotes(body);

    // --- Optionally forward lead to CRM ---
    forwardLead(body, quotes).catch(() => {});

    return NextResponse.json({
      ok: true,
      provider: provider.name,
      count: quotes.length,
      quotes,
    });
  } catch (err: any) {
    console.error("Quote API error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch quotes" },
      { status: 500 }
    );
  }
}
