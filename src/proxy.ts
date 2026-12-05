import { NextResponse, type NextRequest } from "next/server";

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/login", request.url);
  const callbackURL = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  loginUrl.searchParams.set("callbackURL", callbackURL);
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/books" ||
    request.nextUrl.pathname === "/catalog"
  ) {
    return NextResponse.next();
  }

  const cookie = request.headers.get("cookie");
  if (!cookie) {
    return redirectToLogin(request);
  }

  let response: Response;
  try {
    response = await fetch(new URL("/api/auth/get-session", request.url), {
      cache: "no-store",
      headers: { cookie },
    });
  } catch {
    return NextResponse.json(
      { message: "The authentication service is unavailable." },
      { status: 503 },
    );
  }

  if (response.status >= 500) {
    return NextResponse.json(
      { message: "The authentication service is unavailable." },
      { status: 503 },
    );
  }

  if (!response.ok) {
    return redirectToLogin(request);
  }

  try {
    const session = await response.json();
    if (!session?.user?.id) {
      return redirectToLogin(request);
    }
  } catch {
    return NextResponse.json(
      { message: "The authentication service returned an invalid response." },
      { status: 503 },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/add-book/:path*",
    "/books/:path*",
    "/catalog/:path*",
    "/my-books/:path*",
    "/my-borrows/:path*",
    "/profile/:path*",
  ],
};
