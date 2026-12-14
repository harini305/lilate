import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Story from '@/components/Story';
import Classes from '@/components/Classes';
import Studios from '@/components/Studios';
import Equipment from '@/components/Equipment';
import Reviews from '@/components/Reviews';
import Book from '@/components/Book';
import Footer from '@/components/Footer';
import Motion from '@/components/Motion';

export default function Home() {
  return (
    <>
      <a className="skip" href="#story">Skip to content</a>
      <Header home />
      <main id="main">
        <Hero />
        <Story />
        <Classes />
        <Studios />
        <Equipment />
        <Reviews />
        <Book />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
