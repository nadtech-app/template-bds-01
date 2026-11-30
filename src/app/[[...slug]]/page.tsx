import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPage, paths, searchPages } from "@/lib/novasky";

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ s?: string | string[] }>;
};

export function generateStaticParams() {
  return paths.map((path) => ({ slug: path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getPage((await params).slug);
  if (!page) return {};

  return {
    metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3100"),
    title: page.title,
    description: page.description,
    icons: "/sites/novasky/images/logo-novasky-bd5bb083ea.webp",
    openGraph: {
      title: page.title,
      description: page.description,
      locale: page.lang === "en" ? "en_US" : "vi_VN",
      siteName: "Novasky",
      images: page.image ? [page.image] : [],
    },
  };
}

export default async function NovaskyPage({ params, searchParams }: Props) {
  const page = getPage((await params).slug);
  if (!page) notFound();

  if (page.path === "/" || page.path === "/en/") {
    const { s } = await searchParams;
    const query = (Array.isArray(s) ? s[0] : s)?.trim().slice(0, 150);
    if (query) return <SearchResults query={query} lang={page.lang} action={page.path} />;
  }

  return <main id="main" dangerouslySetInnerHTML={{ __html: page.main.html }} />;
}

function SearchResults({ query, lang, action }: { query: string; lang: string; action: string }) {
  const english = lang === "en";
  const results = searchPages(query, lang);
  const empty = english ? "No results found." : "Không tìm thấy kết quả.";

  return (
    <main id="main">
      <div id="search-page">
        <section className="search-page">
          <div className="grid-container search-tabs">
            <h1 className="sec-heading text-primary">
              {english ? "Search results for" : "Kết quả tìm kiếm cho"} “{query}”
            </h1>
            <form className="novasky-search-form searchform mb-6 flex items-center gap-3" action={action} role="search">
              <input className="mb-0" type="search" name="s" aria-label={english ? "Search" : "Tìm kiếm"} defaultValue={query} required />
              <button className="button primary mb-0">{english ? "Search" : "Tìm kiếm"}</button>
            </form>
            <div className="search-tabs-title">
              <button type="button" className="search-tab-title active" data-id="tab-post" aria-pressed="true">
                {english ? "Articles" : "Bài viết"}
              </button>
              <button type="button" className="search-tab-title" data-id="tab-project" aria-pressed="false">
                {english ? "Projects" : "Dự án"}
              </button>
            </div>
            <div className="search-tabs-content">
              {(["post", "project"] as const).map((kind) => {
                const matches = results.filter((result) => result.kind === kind);
                return (
                  <div key={kind} className={`search-tab-content tab-${kind}${kind === "post" ? " active" : ""}`}>
                    {matches.length ? (
                      <ul className="search-grid m-0 list-none">
                        {matches.map(({ path, title, image }) => (
                          <li key={path} className="post-item relative">
                            <a href={path}>
                              {image && (
                                <Image src={image} alt="" width={400} height={250} className="aspect-8/5 w-full object-cover" unoptimized />
                              )}
                              <h2 className="post-title text-primary text-lg">{title}</h2>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="search-empty text-center">{empty}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
