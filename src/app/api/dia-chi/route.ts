import { NextResponse } from "next/server";
import { getChildUnits, getProvinces } from "@/lib/address";

// GET /api/dia-chi            → danh sách tỉnh/thành phố
// GET /api/dia-chi?cha=79     → các đơn vị cấp dưới của đơn vị 79
export async function GET(req: Request) {
  const parent = new URL(req.url).searchParams.get("cha");
  const units = parent ? await getChildUnits(parent) : await getProvinces();
  return NextResponse.json(
    units.map((u) => ({ code: u.code, name: u.name, level: u.level })),
    { headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
