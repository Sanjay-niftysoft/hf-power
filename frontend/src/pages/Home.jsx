import { useOutletContext } from "react-router-dom";
import HeroSlider from "../components/home/HeroSlider";
import Applications from "../components/home/Applications";
import FeaturedProduct from "../components/home/FeaturedProduct";
import AboutCompany from "../components/home/AboutCompany";
import Industries from "../components/home/Industries";
import WhyChooseUs from "../components/home/WhyChooseUs";
import WorkingProcess from "../components/home/WorkingProcess";
import ContactCTA from "../components/home/ContactCTA";
import ValuableClients from "../components/home/ValuableClients";

function Home() {
  const { onOpenEnquiry } = useOutletContext() || {};

  return (
    <>
      <HeroSlider onOpenEnquiry={onOpenEnquiry} />
      <Applications />
      <FeaturedProduct onOpenEnquiry={onOpenEnquiry} />
      <AboutCompany />
      <Industries onOpenEnquiry={onOpenEnquiry} />
      <WhyChooseUs />
      <WorkingProcess />
      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
      <ValuableClients />
    </>
  );
}

export default Home;
