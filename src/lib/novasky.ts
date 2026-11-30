import contactDetails from "@/data/novasky/contact.json";
import pageContent from "@/data/novasky/pages.json";
import routeData from "@/data/novasky/routes.json";
import shellData from "@/data/novasky/shells.json";

type Markup = { className: string; html: string };

type Route = {
  title: string;
  lang: string;
  description: string;
  image: string;
  shell: string;
  styles: string;
  bodyClass: string;
  searchText: string;
};

type Shell = {
  header: Markup;
  footer: Markup;
  mobile: string;
  skip: string;
};

const routes: Record<string, Route> = routeData;
const pages: Record<string, Markup> = pageContent;
const shells: Record<string, Shell> = shellData;

export const contact = contactDetails;
export const paths = Object.keys(routes);

export function getPage(slug: string[] = []) {
  const path = slug.length ? `/${slug.join("/")}/` : "/";
  const route = routes[path];
  if (!route) return undefined;

  return { ...route, ...shells[route.shell], path, main: pages[path] };
}

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d");
}

export function searchPages(query: string, lang: string) {
  const words = normalize(query).split(/\s+/);
  return paths.flatMap((path) => {
    const route = routes[path];
    const kind = route.bodyClass.includes("single-project") ? "project" : "post";
    if (route.lang !== lang || (kind === "post" && !route.bodyClass.includes("single-post"))) return [];

    const title = route.title.replace(/\s*\|\s*NOVASKY$/i, "");
    const heading = normalize(title);
    const text = normalize(`${title} ${route.searchText} ${route.description}`);
    if (!words.every((word) => text.includes(word))) return [];

    const score = words.filter((word) => heading.includes(word)).length;
    return [{ path, title, kind, image: route.image, score }];
  }).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, lang));
}
