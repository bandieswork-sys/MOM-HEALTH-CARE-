import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/auth";

export async function middleware(req: NextRequest) {
  if (await verifyToken(req.cookies.get("mc_auth")?.value)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}
export const config = { matcher: ["/((?!login|_next|manifest.json|icon.svg|favicon.ico).*)"] };
