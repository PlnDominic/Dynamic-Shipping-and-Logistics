import { NextResponse } from "next/server"

import { createServiceClient } from "@/lib/supabase"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const trackingNumber = url.searchParams.get("trackingNumber")?.trim()

  if (!trackingNumber) {
    return NextResponse.json({ error: "trackingNumber is required" }, { status: 400 })
  }

  try {
    const supabaseAdmin = createServiceClient()

    const { data, error } = await supabaseAdmin
      .from("shipments")
      .select("*")
      .ilike("tracking_number", `%${trackingNumber}%`)
      .maybeSingle()

    if (error) {
      console.error("Error fetching shipment by tracking number:", error)
      return NextResponse.json(
        { error: "Failed to fetch shipment", details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ shipment: data ?? null })
  } catch (error) {
    console.error("Unexpected error during shipment lookup:", error)
    return NextResponse.json(
      {
        error: "Unexpected error fetching shipment",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
