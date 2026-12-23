import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../common/Container";
import {
  clientService,
  resolveClientLogoUrl,
} from "../../services/clientService";

const FALLBACK_CLIENTS = [
  { _id: "1", companyName: "Brakes India Ltd", logoUrl: "/demo/hf-power/client/Brakes-India-Ltd.webp", websiteUrl: "https://www.brakesindia.com/" },
  { _id: "2", companyName: "Ceekay Daikin", logoUrl: "/demo/hf-power/client/Ceekay-Daikin.webp", websiteUrl: "https://www.exedy.co.in/" },
  { _id: "3", companyName: "Devgiri Forgings", logoUrl: "/demo/hf-power/client/Devgiri-Forgings.webp", websiteUrl: "https://www.devgiriforgings.com/" },
  { _id: "4", companyName: "Hiten Fasteners", logoUrl: "/demo/hf-power/client/Hiten-Fasteners.webp", websiteUrl: "https://www.hitenfasteners.com/" },
  { _id: "5", companyName: "HSI Automotives", logoUrl: "/demo/hf-power/client/HSI-Automotives.webp", websiteUrl: "https://www.hwaseung.com/" },
  { _id: "6", companyName: "IP Rings Ltd", logoUrl: "/demo/hf-power/client/IP-Rings-Ltd.webp", websiteUrl: "https://www.iprings.com/" },
  { _id: "7", companyName: "Lucas TVS", logoUrl: "/demo/hf-power/client/Lucas-TVS.webp", websiteUrl: "https://www.lucas-tvs.com/" },
  { _id: "8", companyName: "MM Forgings", logoUrl: "/demo/hf-power/client/MM-Forgings.webp", websiteUrl: "https://www.mmforgings.com/" },
  { _id: "9", companyName: "Monal Chains Limited", logoUrl: "/demo/hf-power/client/Monal-Chains-Limited.webp", websiteUrl: "https://www.monalchains.com/" },
  { _id: "10", companyName: "Precision Heat Treat", logoUrl: "/demo/hf-power/client/Precision-heat-treat.webp", websiteUrl: "https://www.precisionheattreat.com/" },
  { _id: "11", companyName: "Rane TRW", logoUrl: "/demo/hf-power/client/Rane-TRW.webp", websiteUrl: "https://ranegroup.com/" },
  { _id: "12", companyName: "Sisco", logoUrl: "/demo/hf-power/client/Sisco.webp", websiteUrl: "https://www.siscoindia.com/" },
  { _id: "13", companyName: "SPM India", logoUrl: "/demo/hf-power/client/SPM-India.webp", websiteUrl: "https://www.spmindia.com/" },
  { _id: "14", companyName: "Susira Industries", logoUrl: "/demo/hf-power/client/Susira-Industries.webp", websiteUrl: "https://www.susiraindustries.com/" },
  { _id: "15", companyName: "Tube Products", logoUrl: "/demo/hf-power/client/Tube-Products.webp", websiteUrl: "https://www.tiindia.com/" },
  { _id: "16", companyName: "Wipro", logoUrl: "/demo/hf-power/client/Wipro.webp", websiteUrl: "https://www.wipro.com/" },
];

function ValuableClients() {
  const [clients, setClients] = useState(FALLBACK_CLIENTS);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await clientService.getPublic("marquee");
        if (active && Array.isArray(res?.items) && res.items.length > 0) {
          setClients(res.items);
        }
      } catch {
        // Keep fallback if backend is offline
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const track = [...clients, ...clients];

  return (
    <section className="overflow-hidden bg-white py-10 text-[#20242A] md:py-12">
      <Container>
        <h2
          className="mb-8 text-center font-heading font-bold tracking-[-0.02em] text-[#20242A]"
          style={{ fontSize: "clamp(1.75rem, 3vw, 2.5rem)" }}
        >
          Our Valuable Clients
        </h2>
      </Container>

      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="flex w-max gap-5 px-4 animate-[marquee_65s_linear_infinite] motion-reduce:animate-none"
          style={{
            animationPlayState: isPaused ? "paused" : "running",
          }}
        >
          {track.map((client, idx) => {
            const hasUrl = Boolean(client.websiteUrl);
            const isClone = idx >= clients.length;
            const img = (
              <img
                src={resolveClientLogoUrl(client.logoUrl)}
                alt={client.altText || client.companyName}
                loading="lazy"
                className="max-h-16 w-auto object-contain md:max-h-20"
              />
            );
            return hasUrl ? (
              <a
                key={`${client._id}-${idx}`}
                href={client.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isClone ? -1 : undefined}
                aria-hidden={isClone || undefined}
                aria-label={`Visit ${client.companyName} website`}
                className="flex h-24 w-56 shrink-0 items-center justify-center rounded-[6px] border border-[#E5E5E5] bg-white px-5 py-3 transition-colors duration-200 hover:border-[#980E16]/40 md:h-28 md:w-68"
              >
                {img}
              </a>
            ) : (
              <div
                key={`${client._id}-${idx}`}
                aria-hidden={isClone || undefined}
                className="flex h-24 w-56 shrink-0 items-center justify-center rounded-[6px] border border-[#E5E5E5] bg-white px-5 py-3 md:h-28 md:w-68"
              >
                {img}
              </div>
            );
          })}
        </div>
      </div>

      <Container>
        <div className="mt-7 text-center">
          <Link
            to="/clients"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#980E16] hover:underline"
          >
            View All Clients →
          </Link>
        </div>
      </Container>
    </section>
  );
}

export default ValuableClients;
