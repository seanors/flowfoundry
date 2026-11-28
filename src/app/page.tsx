import { Footer } from "@/components/footer";
import { FounderSection } from "@/components/home/founder-section";
import { HeroSection } from "@/components/home/hero-section";
import { LabPreview } from "@/components/home/lab-preview";
import { LibrarySection } from "@/components/home/library-section";
import { NewThisWeek } from "@/components/home/new-this-week";
import { Navbar } from "@/components/navbar";
import { Newsletter } from "@/components/newsletter";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <NewThisWeek />
        <LabPreview />
        <LibrarySection />
        <FounderSection />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}
