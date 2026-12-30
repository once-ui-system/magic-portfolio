import { features } from "@/resources";
import { buildSearchText } from "@/utils/searchText";
import { NextResponse } from "next/server";

// Built once with the site. The command palette fetches it when it's first opened.
export const dynamic = "force-static";

export function GET() {
  if (!(features.search ?? true) || !(features.fullTextSearch ?? true)) {
    return new NextResponse("Not found", { status: 404 });
  }
  return NextResponse.json(buildSearchText());
}
