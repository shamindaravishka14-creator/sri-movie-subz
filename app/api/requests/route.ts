import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Requests are handled directly through WhatsApp. Do not store them in Neon.
export async function POST() {
  return NextResponse.json(
    { error: "Website requests are sent through WhatsApp and are not stored here." },
    { status: 410 }
  );
}
