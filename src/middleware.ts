import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  // Skip auth for webhook endpoint
  if (req.nextUrl.pathname.startsWith("/api/webhook")) {
    return NextResponse.next();
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader) {
    const base64 = authHeader.split(" ")[1] ?? "";
    const [user, pass] = Buffer.from(base64, "base64").toString().split(":");
    if (
      user === process.env.DASHBOARD_USER &&
      pass === process.env.DASHBOARD_PASS
    ) {
      return NextResponse.next();
    }
  }

  return new NextResponse("Unauthorized", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Vigil"' },
  });
}

export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
