import Script from "next/script";
import type { ReactNode } from "react";
import { ScrollReveal } from "@/components/sites/novasky/scroll-reveal";
import { SiteInteractions } from "@/components/sites/novasky/site-interactions";
import { contact, getPage } from "@/lib/novasky";
import "../globals.css";

type Props = {
  children: ReactNode;
  params: Promise<{ slug?: string[] }>;
};

export default async function NovaskyLayout({ children, params }: Props) {
  const page = getPage((await params).slug) ?? getPage()!;

  return (
    <html lang={page.lang} className="js">
      <body className={page.bodyClass}>
        <script src="/demo-form.js" async />
        <link
          rel="stylesheet"
          href={`/sites/novasky/styles/${page.styles}.css`}
          precedence="novasky"
        />
        <div className="trevi-page">
          <a href="#main" className="skip-link screen-reader-text">
            {page.skip}
          </a>
          <div id="wrapper">
            <header id="header" className={page.header.className} dangerouslySetInnerHTML={{ __html: page.header.html }} />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/v5-font-face.min.css" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" /><link rel="stylesheet" href="/fa-icon-size.css" />
            {children}
            <footer id="footer" className={page.footer.className}>
              <div className="contents" dangerouslySetInnerHTML={{ __html: page.footer.html }} />
              <div className="nad-credit relative px-4 py-3 text-center text-sm">
                <a href={contact.site}>Design &amp; development by NAD</a> {" · "}<a href="https://maps.app.goo.gl/nGjwQy53cUoebNkU9">Google Maps</a>
              </div>
            </footer>
          </div>
          <div className="contents" dangerouslySetInnerHTML={{ __html: page.mobile }} />
        </div>
        <ScrollReveal />
        <SiteInteractions email={contact.email} />
        <Script src="/gsap-fx.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
