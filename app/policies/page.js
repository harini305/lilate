import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { POLICIES } from '@/lib/content';

export const metadata = { title: 'Policies | Lilates' };

export default function Policies() {
  return (
    <>
      <Header home={false} />
      <main className="page-plain">
        <div className="page-fit">
          <div className="intro">
            <h1 style={{ fontSize: 'var(--fs-h2)' }}>Refund and cancellation policies</h1>
            <p>These apply to every Lilates studio and package.</p>
          </div>
          <div className="policy-grid">
            <section className="policy-card" aria-labelledby="refund-h">
              <h2 id="refund-h">Refund policy</h2>
              <ul>{POLICIES.refund.map((t) => <li key={t}>{t}</li>)}</ul>
              <div className="ph policy-photo">
                <img src="/img/studio-renon-1-1400.webp" alt="The wood-accented Lilates Renon studio" loading="lazy" decoding="async" />
              </div>
            </section>
            <section className="policy-card" aria-labelledby="cancel-h">
              <h2 id="cancel-h">Cancellation policy</h2>
              <ul>{POLICIES.cancellation.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
