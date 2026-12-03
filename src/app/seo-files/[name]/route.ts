// A file uploaded in Admin → SEO Manager → Advanced SEO (llms.txt, search
// engine verification .html, extra .xml), served at the site root:
// next.config's rewrite sends /llms.txt here.
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");
const FILE_NAME = /^[a-z0-9][a-z0-9._-]{0,99}\.(txt|xml|html)$/;

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name.toLowerCase();
  if (!FILE_NAME.test(name)) return new Response("Not found", { status: 404 });

  try {
    // Admin edits show up within a minute.
    const response = await fetch(`${API_BASE_URL}/public/websites/city-calls/seo-files/${encodeURIComponent(name)}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    return new Response(await response.text(), {
      status: 200,
      headers: {
        "Content-Type": response.headers.get("content-type") ?? "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
        // Uploaded HTML must not run scripts on citycalls.in.
        "Content-Security-Policy": "sandbox",
        "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      },
    });
  } catch {
    return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}
