import { BUTIK, gemBesog } from "../lib/qr-lager.mjs";

const headers = {
  Location: "/",
  "Cache-Control": "no-store",
  "Netlify-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

export default async (request) => {
  if (request.method === "GET") {
    try {
      await gemBesog(BUTIK);
    } catch (error) {
      console.error("Butik-tæller fejlede", error);
    }
  }

  return new Response(null, { status: 302, headers });
};
