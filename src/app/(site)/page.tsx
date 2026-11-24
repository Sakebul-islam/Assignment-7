import { AreaStrip } from "@/components/home/area-strip";
import { Cta } from "@/components/home/cta";
import { Faq } from "@/components/home/faq";
import { FeaturedRooms } from "@/components/home/featured-rooms";
import { Features } from "@/components/home/features";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Owners } from "@/components/home/owners";

export default function HomePage() {
  return (
    <>
      <Hero />
      <AreaStrip />
      <FeaturedRooms />
      <HowItWorks />
      <Features />
      <Owners />
      <Faq />
      <Cta />
    </>
  );
}
