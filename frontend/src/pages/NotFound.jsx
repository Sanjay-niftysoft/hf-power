import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-white px-4 py-16">
      <div className="max-w-md text-center">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#980E16] uppercase">
          404 Error
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-[#171717] sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mt-3 text-base text-[#555555]">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-[6px] bg-[#980E16] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#780B12]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
