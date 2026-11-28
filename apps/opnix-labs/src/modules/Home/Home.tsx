import {
  HeroImageBackground,
  HeroSection,
  TechStack,
  AboutUs,
  HowWeWork,
  WhyChooseUs,
  Faq,
  Cta,
} from './Folds';

export default function Home() {
  return (
    <>
      <HeroImageBackground>
        <HeroSection />
      </HeroImageBackground>
      <AboutUs />
      <TechStack />
      <HowWeWork />
      <WhyChooseUs />
      <Faq />
      <Cta />
    </>
  );
}
