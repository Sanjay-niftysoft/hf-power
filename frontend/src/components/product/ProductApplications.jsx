import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

function ProductApplications({ applications }) {
  return (
    <div>
      <div className="w-full">
        <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
          {applications.heading}
        </h2>
        <p className="mt-3 text-[15px] leading-[1.7] text-black sm:text-[17px]">
          {applications.intro}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {applications.items.map((item) => (
          <Link
            key={item.id}
            to={item.href}
            className="group flex flex-col overflow-hidden rounded-[12px] border border-[#D4D4D4] bg-white transition-colors duration-200 hover:border-[#980E16]/50"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#F3F4F6]">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold text-black transition-colors duration-200 group-hover:text-[#980E16]">
                    {item.title}
                  </h3>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-black transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#980E16]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-2 text-sm leading-relaxed text-black">
                  {item.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default ProductApplications;
