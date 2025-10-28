import { NextResponse } from "next/server"

import { createServiceClient } from "@/lib/supabase"

type UpdateTrackingPayload = {
  trackingNumber?: string
  status?: string
  currentLocation?: string
  estimatedDelivery?: string | null
  notes?: string | null
}

const REQUIRED_FIELDS: Array<keyof UpdateTrackingPayload> = [
  "trackingNumber",
  "status",
  "currentLocation",
]

export async function POST(request: Request) {
  let body: UpdateTrackingPayload

  try {
    body = await request.json()
  } catch (error) {
    console.error("Invalid JSON payload for update tracking:", error)
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const missing = REQUIRED_FIELDS.filter((field) => !body[field] || body[field]?.toString().trim() === "")
  if (missing.length > 0) {
    return NextResponse.json({ error: `Missing required fields: ${missing.join(", ")}` }, { status: 400 })
  }

  try {
    const supabaseAdmin = createServiceClient()

    // Call RPC with explicit null casting for optional parameters to avoid overload ambiguity
    const rpcParams: any = {
      p_tracking_number: body.trackingNumber,
      p_status: body.status,
      p_current_location: body.currentLocation,
    }
    
    // Only add optional parameters if they have values
    if (body.estimatedDelivery) {
      rpcParams.p_estimated_delivery = body.estimatedDelivery
    }
    if (body.notes) {
      rpcParams.p_notes = body.notes
    }

    const { data, error } = await supabaseAdmin.rpc("update_shipment_tracking", rpcParams)

    if (error) {
      console.error("Error executing update_shipment_tracking RPC:", error)
      return NextResponse.json(
        {
          error: "Failed to update shipment",
          details: error.message,
        },
        { status: 500 }
      )
    }

    if (!data || data.success !== true || !data.shipment_id) {
      const rpcError = typeof data?.error === "string" ? data.error : "Unable to update shipment"
      console.error("RPC returned unsuccessful response:", data)
      return NextResponse.json({ error: rpcError }, { status: 400 })
    }

    const { data: shipment, error: fetchError } = await supabaseAdmin
      .from("shipments")
      .select("*")
      .eq("id", data.shipment_id)
      .single()

    if (fetchError) {
      console.error("Failed to fetch updated shipment:", fetchError)
      return NextResponse.json(
        {
          error: "Shipment updated but retrieval failed",
          details: fetchError.message,
        },
        { status: 500 }
      )
    }

    return NextResponse.json({ shipment })
  } catch (error) {
    console.error("Unexpected error updating shipment tracking:", error)
    return NextResponse.json(
      {
        error: "Unexpected server error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
