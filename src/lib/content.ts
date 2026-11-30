import raw from "@/data/content.json";

export type ContentSection = { title: string; subtitle: string; text: string[]; images: string[]; links: { label: string; href: string }[]; cards: { title: string; href: string; image: string; text: string }[]; body: string };
export type ContentPage = { path: string; title: string; lang: string; kind: string; image: string; description: string; sections: ContentSection[]; body: string };
export const site = raw.site;
export const pages = raw.pages as Record<string, ContentPage>;
export const routePaths = Object.keys(pages);
export function pageFromSegments(segments: string[]) {
  const path = segments.length ? `/${segments.join("/")}/` : "/";
  return pages[path];
}
