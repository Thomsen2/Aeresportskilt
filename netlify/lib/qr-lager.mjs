import { getStore } from "@netlify/blobs";

const STORE = "qr-aeresportskilt";
export const BUTIK = "qr-butik";

function aaben(navn = STORE) {
  return getStore({ name: navn, consistency: "strong" });
}

function skalTaelle() {
  const context = process.env.CONTEXT;
  return !context || context === "production";
}

export async function gemBesog(navn = STORE) {
  if (!skalTaelle()) return;
  const tid = new Date().toISOString();
  const key = `${tid}_${crypto.randomUUID()}`;
  await aaben(navn).set(key, tid, { onlyIfNew: true });
}

export async function hentBesog(navn = STORE) {
  const { blobs } = await aaben(navn).list();
  return blobs
    .map((blob) => blob.key.split("_")[0])
    .filter((tid) => !Number.isNaN(Date.parse(tid)))
    .sort();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function taeller(tider, fejl, format) {
  const antal = fejl ? "–" : String(tider.length);
  const seneste = fejl ? [] : [...tider].reverse().slice(0, 50);
  const liste = fejl
    ? "<p>Tælleren kan ikke læses lige nu.</p>"
    : seneste.length
      ? `<ol>${seneste
          .map((tid) => `<li>${escapeHtml(format.format(new Date(tid)))}</li>`)
          .join("")}</ol>`
      : "<p>Ingen scanninger endnu.</p>";
  return `<p>Antal gange koden er åbnet</p>
    <p class="tal">${antal}</p>
    <h3>Seneste</h3>
    ${liste}`;
}

export function side(tider, fejl = false, butik = { tider: [], fejl: false }) {
  const format = new Intl.DateTimeFormat("da-DK", {
    timeZone: "Europe/Copenhagen",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>QR-scanninger</title>
  <style>
    body { margin: 0; background: #e7e2d8; color: #1a1510; font-family: Georgia, serif; }
    main { max-width: 36rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    .tal { font-family: "Segoe UI", sans-serif; font-size: 3rem; line-height: 1; margin: 0.25rem 0 0; }
    section + section { margin-top: 2.75rem; padding-top: 2rem; border-top: 1px solid rgba(26, 21, 16, 0.15); }
    ol { padding-left: 1.2rem; }
    li { margin: 0.35rem 0; }
    a { color: #6e4a2a; }
    label { display: block; margin: 1.2rem 0 0.4rem; }
    input, button { font-family: "Segoe UI", sans-serif; font-size: 1rem; }
    input { display: block; width: 100%; max-width: 18rem; box-sizing: border-box; padding: 0.65rem 0.7rem; }
    button { margin-top: 0.8rem; background: #1a1510; color: #f8f5ef; border: 0; padding: 0.65rem 1rem; }
  </style>
</head>
<body>
  <main>
    <section>
      <h1>QR-scanninger</h1>
      ${taeller(tider, fejl, format)}
    </section>
    <section>
      <h2>Butik</h2>
      ${taeller(butik.tider, butik.fejl, format)}
    </section>
    <p><a href="/">Til forsiden</a></p>
  </main>
</body>
</html>`;
}

export function laasSide(forkert = false, ikkeSatOp = false) {
  const besked = ikkeSatOp
    ? "<p>Låsen er ikke sat op endnu.</p>"
    : forkert
      ? "<p>Kodeordet passer ikke.</p>"
      : "";
  return `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>QR-scanninger</title>
  <style>
    body { margin: 0; background: #e7e2d8; color: #1a1510; font-family: Georgia, serif; }
    main { max-width: 36rem; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
    a { color: #6e4a2a; }
    label { display: block; margin: 1.2rem 0 0.4rem; }
    input, button { font-family: "Segoe UI", sans-serif; font-size: 1rem; }
    input { display: block; width: 100%; max-width: 18rem; box-sizing: border-box; padding: 0.65rem 0.7rem; }
    button { margin-top: 0.8rem; background: #1a1510; color: #f8f5ef; border: 0; padding: 0.65rem 1rem; }
  </style>
</head>
<body>
  <main>
    <h1>QR-scanninger</h1>
    <p>Skriv kodeordet for at se, hvor mange gange koden er åbnet.</p>
    ${besked}
    <form method="post" action="/qr-besog">
      <label for="kode">Kodeord</label>
      <input id="kode" name="kode" type="password" autocomplete="current-password" required>
      <button type="submit">Vis scanninger</button>
    </form>
  </main>
</body>
</html>`;
}
