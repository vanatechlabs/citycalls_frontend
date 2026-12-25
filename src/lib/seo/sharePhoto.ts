import { resolveShareImageUrl } from "@/lib/api/cityCallsHome";

// A photo as share previews want it: a 1200×630 JPG, as WhatsApp skips WebP and
// very large files. Bundled service photos have such a copy in assets/share.
// "" when there is none, or for the site-wide picture (the JPG default is used).
export function sharePhoto(image = ""): string {
  if (!image || /\/og-image\.\w+$/.test(image)) return "";
  const bundled = /^\/assets\/Services\/(s\d+)\.\w+$/.exec(image);
  if (bundled) return SHARE_COPIES.has(bundled[1]) ? `/assets/share/${bundled[1]}.jpg` : "";
  if (image.startsWith("/assets/")) return "";
  return resolveShareImageUrl(image).replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:f_auto[^/]*\/)?(?=v\d|[^,]*$)/i, "$1f_jpg,q_auto,c_fill,g_auto,w_1200,h_630/");
}

// An og:image entry; its size (when known) lets apps show it on the first share.
export const ogImage = (url: string, alt?: string) => ({
  url,
  ...(alt && { alt }),
  ...(/^\/assets\/share\/|\/f_jpg,q_auto,c_fill,g_auto,w_1200,h_630\//.test(url) && { width: 1200, height: 630 }),
});

const SHARE_COPIES = new Set(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s10", "s11"]);
