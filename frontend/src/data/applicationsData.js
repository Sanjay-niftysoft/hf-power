import inductionHeatTreatingImg from "../application/Induction Heat Treating.png";
import inductionScanHardeningImg from "../application/Induction Scan Hardening.png";
import brazingSolderingImg from "../application/Brazing & Soldering System.png";

export const applicationsData = [
  {
    id: "01",
    title: "Induction Heat Treating",
    description:
      "Induction heating equipment for hardening, tempering and specialised thermal processing of industrial components.",
    image: inductionHeatTreatingImg,
    alt: "Induction heat treating process",
    href: "/applications/induction-heat-treating",
  },
  {
    id: "02",
    title: "Induction Scan Hardening",
    description:
      "Heating solutions for billets, bar ends and tubular components before forging and forming operations.",
    image: inductionScanHardeningImg,
    alt: "Induction scan hardening process",
    href: "/applications/induction-scan-hardening",
  },
  {
    id: "03",
    title: "Melting Systems",
    description:
      "Induction melting systems for steel, iron, copper, brass and selected precious metals.",
    image: brazingSolderingImg,
    alt: "Industrial induction melting system",
    href: "/applications/melting-systems",
  },
];
