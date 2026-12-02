import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { BUTIK, hentBesog, laasSide, side } from "../lib/qr-lager.mjs";

const COOKIE = "qr_besog";

function sha(value) {
  return createHash("sha256").update(String(value)).digest();
}

function kodeord() {
  return process.env.QR_BESOG_KODE || "";
}

function kodeOk(indsendt) {
  const kode = kodeord();
  if (!kode) return false;
  return timingSafeEqual(sha(indsendt), sha(kode));
}

function signatur() {
  return createHmac("sha256", kodeord()).update("qr-besog").digest("hex");
}

function cookieVaerdi(request) {
  const header = request.headers.get("cookie") || "";
  for (const del of header.split(";")) {
    const [navn, ...rest] = del.trim().split("=");
    if (navn === COOKIE) return decodeURIComponent(rest.join("="));
  }
  return "";
}

function cookieOk(request) {
  if (!kodeord()) return false;
  const vaerdi = cookieVaerdi(request);
  const forventet = signatur();
  if (vaerdi.length !== forventet.length) return false;
  return timingSafeEqual(Buffer.from(vaerdi), Buffer.from(forventet));
}

function htmlHeaders() {
  return new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Netlify-CDN-Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
}

function cookieHeader() {
  return `${COOKIE}=${signatur()}; HttpOnly; Secure; SameSite=Lax; Path=/qr-besog; Max-Age=2592000`;
}

export default async (request) => {
  if (!kodeord()) {
    return new Response(laasSide(false, true), { status: 503, headers: htmlHeaders() });
  }

  if (request.method === "POST") {
    let indsendt = "";
    try {
      const form = await request.formData();
      indsendt = String(form.get("kode") || "");
    } catch {
      indsendt = "";
    }
    if (!kodeOk(indsendt)) {
      return new Response(laasSide(true), { status: 401, headers: htmlHeaders() });
    }
    const headers = htmlHeaders();
    headers.set("Location", "/qr-besog");
    headers.delete("Content-Type");
    headers.append("Set-Cookie", cookieHeader());
    return new Response(null, { status: 303, headers });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405 });
  }

  if (!cookieOk(request)) {
    return new Response(laasSide(false), { status: 200, headers: htmlHeaders() });
  }

  const laes = async (navn) => {
    try {
      return { tider: await hentBesog(navn), fejl: false };
    } catch (error) {
      console.error("QR-oversigt fejlede", navn, error);
      return { tider: [], fejl: true };
    }
  };
  const [qr, butik] = await Promise.all([laes(), laes(BUTIK)]);
  return new Response(side(qr.tider, qr.fejl, butik), { status: 200, headers: htmlHeaders() });
};
