import Link from "next/link";
import { site } from "@/lib/content";

export default function Footer() {
  return <footer className="site-footer"><div className="footer-inner"><Link href="/" aria-label="NOVASKY"><img className="footer-logo" src={site.logo} alt="NOVASKY" /></Link><div className="footer-links">{site.menu.filter((item) => item.label).map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</div><p>Đi tìm giá trị cho cộng đồng, hạnh phúc cho khách hàng và niềm tự hào cho mỗi người Việt Nam.</p></div><div className="credit"><a href="https://nadtech.app/">Design &amp; development by NAD</a></div></footer>;
}
