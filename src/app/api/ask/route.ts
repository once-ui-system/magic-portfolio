import { isRouteEnabled } from "@/utils/routes";
import { buildPassages } from "@/utils/passages";
import { NextResponse } from "next/server";

// Built once with the site. The /ask page fetches it and searches it in the browser.
export const dynamic = "force-static";

export function GET() {
  if (!isRouteEnabled("/ask")) return new NextResponse("Not found", { status: 404 });
  return NextResponse.json(buildPassages());
}
