import Link from "next/link";
import { ArrowRight, MapPin, Phone, Mail } from "lucide-react";
import type { ContentPage, ContentSection } from "@/lib/content";
import contact from "@/data/novasky/contact.json";

function Section({ section, index }: { section: ContentSection; index: number }) {
  return <section className={`content-section section-${index % 2}`}>
    <div className="section-copy">
      {section.subtitle && <p className="eyebrow">{section.subtitle}</p>}
      {section.title && <h2>{section.title}</h2>}
      {section.text.map((text, i) => <p key={i}>{text}</p>)}
      {section.links.length > 0 && <div className="section-links">{section.links.slice(0, 4).map((link) => <Link href={link.href} key={`${link.href}-${link.label}`}>{link.label}<ArrowRight size={15} /></Link>)}</div>}
    </div>
    {section.cards.length > 0 ? <div className="section-cards">{section.cards.slice(0, 8).map((card, i) => <Link className="content-card" href={card.href || "#"} key={`${card.href}-${i}`}>{card.image && <img src={card.image} alt="" loading="lazy" />}<div><h3>{card.title}</h3><p>{card.text}</p><span>Xem chi tiết <ArrowRight size={14} /></span></div></Link>)}</div> : section.images.length > 0 && <div className="section-images">{section.images.slice(0, 4).map((image, i) => <img key={`${image}-${i}`} src={image} alt={section.title || "NOVASKY"} loading="lazy" />)}</div>}
  </section>;
}

function Contact() {
  return <section className="contact-panel"><div className="contact-details"><p><MapPin />Hà Nội, Việt Nam</p><p><Phone /><a href={`tel:${contact.phone}`}>{contact.phone}</a></p><p><Mail /><a href={`mailto:${contact.email}`}>{contact.email}</a></p><a className="text-link" href={contact.maps} target="_blank" rel="noreferrer">Xem bản đồ <ArrowRight size={16} /></a></div><form action={`mailto:${contact.email}`} method="post" encType="text/plain"><h2>Liên hệ với chúng tôi</h2><label>Họ và tên<input name="name" required /></label><label>Email<input name="email" type="email" required /></label><label>Số điện thoại<input name="phone" type="tel" /></label><label>Nội dung<textarea name="message" rows={4} required /></label><button type="submit">Gửi liên hệ <ArrowRight size={16} /></button></form></section>;
}

export default function PageView({ page }: { page: ContentPage }) {
  if (page.path === "/" || page.path === "/en/") {
    const hero = page.sections[0];
    return <main><section className="home-hero" style={{ backgroundImage: `url('${hero?.images[0] || page.image}')` }}><div><p className="eyebrow">Kết nối cơ hội, lan tỏa giá trị, đồng hành bền vững</p><h1>NOVASKY</h1></div></section><div className="home-sections">{page.sections.slice(1).map((section, i) => <Section section={section} index={i} key={`${section.title}-${i}`} />)}</div></main>;
  }
  const isArticle = page.kind === "article";
  return <main>
    <section className={`page-hero ${page.image ? "with-image" : ""}`} style={page.image ? { backgroundImage: `linear-gradient(90deg,rgba(13,15,43,.75),rgba(13,15,43,.1)),url('${page.image}')` } : undefined}><div className="page-hero-inner"><p className="eyebrow">NOVASKY</p><h1>{page.title}</h1><p><Link href="/">Trang chủ</Link> <span>/</span> {page.title}</p></div></section>
    {page.kind === "contact" ? <Contact /> : isArticle ? <article className="article-body" dangerouslySetInnerHTML={{ __html: page.body }} /> : <div className="page-sections">{page.sections.map((section, i) => <Section section={section} index={i} key={`${section.title}-${i}`} />)}</div>}
  </main>;
}
