import { Navbar } from '@/components/navigation/Navbar';
import { Hero } from '@/components/sections/Hero';
import { BuildingReveal } from '@/components/sections/BuildingReveal';
import { About } from '@/components/sections/About';
import { Projects } from '@/components/sections/Projects';
import { MapSection } from '@/components/sections/MapSection';
import { Flats } from '@/components/sections/Flats';
import { Footer } from '@/components/sections/Footer';
import { BackToTop } from '@/components/ui/BackToTop';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="top">
        <Hero />
        <BuildingReveal />
        <About />
        <Projects />
        <MapSection />
        <Flats />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
