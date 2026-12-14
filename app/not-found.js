import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Header home={false} />
      <main className="page-plain">
        <div className="page-fit">
          <div className="notfound">
            <div className="txt">
              <h1 style={{ fontSize: 'var(--fs-h2)' }}>This page has moved</h1>
              <p>Everything Lilates now lives on one page: our story, classes, studios and booking.</p>
              <Link href="/" prefetch={false} className="btn btn-ink">Back to Lilates</Link>
            </div>
            <div className="ph chev"><img src="/img/studio-kerobokan-1-1400.webp" alt="A group session at Lilates Kerobokan" /></div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
