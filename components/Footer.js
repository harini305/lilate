import Link from 'next/link';
import { MARKETING } from '@/lib/content';

export default function Footer() {
  return (
    <footer className="footer" id="site-footer" data-reveal-group="">
      <Link href="/" prefetch={false} aria-label="Lilates home">
        <img src="/brand/lockup.png" alt="Lilates" width="400" height="205" />
      </Link>
      <div className="contact">
        <a href={`tel:${MARKETING.tel}`}>{MARKETING.phone}</a>
        <a href={`mailto:${MARKETING.email}`}>{MARKETING.email}</a>
      </div>
      <nav aria-label="Footer">
        <Link href="/policies" prefetch={false}>Policies</Link>
        <a className="ig" href={MARKETING.instagram} target="_blank" rel="noopener noreferrer">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>
          Instagram
        </a>
        <small>© {new Date().getFullYear()} Lilates</small>
      </nav>
    </footer>
  );
}
