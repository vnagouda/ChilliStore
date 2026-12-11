import { NextRequest, NextResponse } from "next/server";
import type { ServiceabilityResponse } from "@/types/commerce";
import { checkRateLimit } from "@/lib/rateLimit";

const PIN_PREFIX_ZONES: Record<
  string,
  { city: string; state: string; min: number; max: number; courier: string }
> = {
  "50": { city: "Hyderabad", state: "Telangana", min: 1, max: 2, courier: "Blue Dart Express" },
  "52": { city: "Guntur / Vijayawada", state: "Andhra Pradesh", min: 1, max: 2, courier: "YVR Direct Dispatch" },
  "53": { city: "Visakhapatnam", state: "Andhra Pradesh", min: 1, max: 2, courier: "Blue Dart Express" },
  "56": { city: "Bengaluru", state: "Karnataka", min: 2, max: 3, courier: "Blue Dart Air" },
  "60": { city: "Chennai", state: "Tamil Nadu", min: 2, max: 3, courier: "Delhivery Surface" },
  "40": { city: "Mumbai", state: "Maharashtra", min: 2, max: 4, courier: "Blue Dart Air" },
  "11": { city: "New Delhi", state: "Delhi NCR", min: 3, max: 4, courier: "Blue Dart Air" },
  "70": { city: "Kolkata", state: "West Bengal", min: 3, max: 5, courier: "Delhivery Air" },
};

/**
 * GET /api/logistics/serviceability?pincode=522001
 * Structured for drop-in Shiprocket Courier Serviceability API integration.
 */
export async function GET(request: NextRequest) {
  const rate = checkRateLimit(request, "serviceability", 30, 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        serviceable: false,
        pincode: "",
        codAvailable: false,
        upiEligible: false,
        freeShippingEligible: false,
        message: "Too many PIN checks. Please wait a moment.",
      } satisfies ServiceabilityResponse,
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  const pincode = request.nextUrl.searchParams.get("pincode")?.trim() ?? "";

  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    const invalid: ServiceabilityResponse = {
      serviceable: false,
      pincode,
      codAvailable: false,
      upiEligible: false,
      freeShippingEligible: false,
      message: "Please enter a valid 6-digit Indian PIN code (e.g., 522001).",
    };
    return NextResponse.json(invalid, { status: 400 });
  }

  const prefix = pincode.slice(0, 2);
  const zone = PIN_PREFIX_ZONES[prefix] ?? {
    city: "Pan-India Metro & Tier-2",
    state: "India",
    min: 3,
    max: 5,
    courier: "Shiprocket Express Air",
  };

  const payload: ServiceabilityResponse = {
    serviceable: true,
    pincode,
    city: zone.city,
    state: zone.state,
    estimatedDaysMin: zone.min,
    estimatedDaysMax: zone.max,
    codAvailable: true,
    upiEligible: true,
    freeShippingEligible: true,
    courierPartner: zone.courier,
    message: `Express dispatch to ${zone.city} (${pincode}) in ${zone.min}–${zone.max} business days via ${zone.courier}. COD & UPI eligible.`,
  };

  return NextResponse.json(payload, { status: 200 });
}
