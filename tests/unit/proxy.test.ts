import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { buildContentSecurityPolicy, isPrivatePath, proxy } from "@/proxy";

describe("security headers & proxy", () => {
  it("identifies private case and staff routes across locales", () => {
    expect(isPrivatePath("/case/new")).toBe(true);
    expect(isPrivatePath("/en/case/status")).toBe(true);
    expect(isPrivatePath("/ur/case/new")).toBe(true);
    expect(isPrivatePath("/staff/cases")).toBe(true);
    expect(isPrivatePath("/staff/login")).toBe(true);
    expect(isPrivatePath("/api/case")).toBe(true);

    expect(isPrivatePath("/")).toBe(false);
    expect(isPrivatePath("/en/help-now")).toBe(false);
    expect(isPrivatePath("/api/health")).toBe(false);
  });

  it("builds a strict CSP without unsafe-eval in production", () => {
    const prodCsp = buildContentSecurityPolicy("abc123", false);
    expect(prodCsp).toContain("default-src 'self'");
    expect(prodCsp).toContain("frame-ancestors 'none'");
    expect(prodCsp).toContain("script-src 'self' 'nonce-abc123'");
    expect(prodCsp).not.toContain("unsafe-eval");
  });

  it("sets strict security headers and no-store on private routes", () => {
    const request = new NextRequest("https://example.org/en/case/status");
    const response = proxy(request);

    expect(response.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'none'");
    expect(response.headers.get("Strict-Transport-Security")).toContain("max-age=63072000");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Referrer-Policy")).toBe("no-referrer");
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("Cache-Control")).toContain("no-store");
  });

  it("does not force no-store on public help routes", () => {
    const request = new NextRequest("https://example.org/en/help-now");
    const response = proxy(request);

    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Cache-Control")).toBeNull();
  });
});
