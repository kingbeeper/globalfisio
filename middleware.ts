import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth(req => {
    const isAdminRoute = req.nextUrl.pathname.startsWith("/admin");
    const isLoggedIn = !!req.auth;

    if (isAdminRoute && !isLoggedIn) {
        const url = new URL("/login", req.nextUrl.origin);
        url.searchParams.set("from", req.nextUrl.pathname);
        return NextResponse.redirect(url);
    }

    if (req.nextUrl.pathname === "/login" && isLoggedIn) {
        return NextResponse.redirect(new URL("/admin", req.nextUrl.origin));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/admin/:path*", "/login"],
};
