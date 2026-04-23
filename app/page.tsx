import Navbar from "@/components/Navbar";
import ParallaxBags from "@/components/ParallaxBags";
import Footer from "@/components/Footer";
import DynamicPageLayout from "@/components/DynamicPageLayout";

export default function Home() {
  return (
    <main className="relative min-h-screen">
      <ParallaxBags />
      <Navbar />
      <DynamicPageLayout />
      <Footer />
    </main>
  );
}
