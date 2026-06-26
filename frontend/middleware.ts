import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Auth middleware disabled until Clerk keys are configured.
// Re-enable by replacing this with the Clerk middleware (see middleware.ts.example).
export function middleware(_req: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};
