import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Share2,
} from "lucide-react";
import toast from "react-hot-toast";
import Container from "../components/common/Container";
import ContactCTA from "../components/home/ContactCTA";
import { blogService, resolveBlogImageUrl } from "../services/blogService";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function BlogListPage() {
  const { onOpenEnquiry } = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCat = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";

  const [featured, setFeatured] = useState([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    document.title = "Blog | HF Power Technologies – Engineering Insights";
    Promise.all([blogService.getFeatured(), blogService.getCategories()])
      .then(([featRes, catRes]) => {
        setFeatured(featRes.items || []);
        setCategories(catRes.items || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (featured.length <= 1) return undefined;
    const t = setInterval(
      () => setSlideIdx((p) => (p + 1) % featured.length),
      5000
    );
    return () => clearInterval(t);
  }, [featured.length]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setPage(1);
    blogService
      .listPublic({
        page: 1,
        limit: 6,
        category: activeCat === "all" ? "" : activeCat,
        search: searchParams.get("search") || "",
      })
      .then((res) => {
        if (!active) return;
        setBlogs(res.items || []);
        setTotalPages(res.pagination?.totalPages || 1);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCat, searchParams]);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const res = await blogService.listPublic({
        page: nextPage,
        limit: 6,
        category: activeCat === "all" ? "" : activeCat,
        search: searchParams.get("search") || "",
      });
      setBlogs((prev) => [...prev, ...(res.items || [])]);
      setPage(nextPage);
      setTotalPages(res.pagination?.totalPages || 1);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleShare = (e, blog) => {
    e.preventDefault();
    const url = `${window.location.origin}/demo/hf-power/blog/${blog.slug}`;
    navigator.clipboard?.writeText(url);
    toast.success("Article link copied!");
  };

  const activeSlide = featured[slideIdx];

  return (
    <>
      {/* Compact Hero Banner matching Our Clients */}
      <section
        className="relative flex h-[150px] w-full items-center overflow-hidden md:h-[180px] lg:h-[200px]"
        style={{
          background:
            "radial-gradient(circle at center, #F5F6F8 0%, #E5E7EB 55%, #D1D5DB 100%)",
        }}
      >
        <Container>
          <div className="mx-auto max-w-5xl text-center">
            <h1
              className="font-heading font-bold leading-tight tracking-[-0.02em] text-black"
              style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
            >
              Our <span className="text-[#980E16]">Blog</span>
            </h1>
            <div className="mx-auto mt-2.5 h-[2px] w-10 bg-[#980E16]" />
          </div>
        </Container>
      </section>

      {/* Listing Section */}
      <section className="bg-[#F5F6F8] py-14 md:py-20">
        <Container>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <div className="mb-3 flex items-center justify-center gap-3">
              <span className="inline-block h-[2px] w-7 bg-[#980E16]" />
              <span className="text-xs font-semibold tracking-[0.14em] text-black uppercase">
                OUR BLOG
              </span>
              <span className="inline-block h-[2px] w-7 bg-[#980E16]" />
            </div>
            <h2
              className="font-heading font-bold leading-tight tracking-[-0.02em] text-black"
              style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
            >
              Engineering <span className="text-[#980E16]">Insights</span>
            </h2>
            <p className="mt-3 text-[15px] text-black md:text-[16px]">
              Explore technical insights, industry developments and practical
              knowledge about induction heating and manufacturing.
            </p>
          </div>

          {/* Search */}
          <div className="mb-10 flex justify-end">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchParams(
                  searchInput.trim() ? { search: searchInput.trim() } : {}
                );
              }}
              className="relative w-full sm:w-72"
            >
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-black" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search articles..."
                className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white pr-3 pl-9 text-sm text-black outline-none focus:border-[#980E16]"
              />
            </form>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 animate-pulse rounded-xl bg-white"
                />
              ))}
            </div>
          ) : blogs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-white py-20 text-center">
              <p className="font-heading text-lg font-bold text-[#171717]">
                No articles published yet.
              </p>
              <p className="mt-1 text-sm text-[#6B7280]">
                Check back soon for technical insights from HF Power
                Technologies.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => (
                <article
                  key={blog._id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#E8ECF1] bg-white shadow-[0_2px_6px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.10)]"
                >
                  <Link
                    to={`/blog/${blog.slug}`}
                    className="block aspect-[16/10] w-full overflow-hidden bg-[#E5E7EB]"
                  >
                    {blog.featuredImage?.imageUrl && (
                      <img
                        src={resolveBlogImageUrl(blog.featuredImage.imageUrl)}
                        alt={blog.featuredImage.altText || blog.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-2 flex items-center justify-between text-xs font-medium text-black">
                      <span className="uppercase tracking-wider text-[#980E16]">
                        {blog.category?.name || "Article"}
                      </span>
                      <span>{formatDate(blog.publishedAt)}</span>
                    </div>

                    <Link to={`/blog/${blog.slug}`}>
                      <h3 className="font-heading text-lg font-bold leading-snug text-black transition-colors group-hover:text-[#980E16]">
                        {blog.title}
                      </h3>
                    </Link>

                    <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-black">
                      {blog.shortDescription}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-[#EDF0F4] pt-4 text-xs text-black">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#980E16]/10 font-bold text-[#980E16]">
                          {(blog.author?.name || "H")[0].toUpperCase()}
                        </span>
                        <span className="font-medium text-black">
                          {blog.author?.name || "HF Power"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {blog.readingTime || 1}{" "}
                          min
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleShare(e, blog)}
                          aria-label="Share article"
                          className="cursor-pointer rounded p-1 text-black hover:bg-[#F5F6F8] hover:text-[#980E16]"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                        <Link
                          to={`/blog/${blog.slug}`}
                          className="inline-flex items-center gap-1 rounded-[4px] bg-[#980E16] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#7D0B12]"
                        >
                          View <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {page < totalPages && (
            <div className="mt-12 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={handleLoadMore}
                className="inline-flex cursor-pointer items-center gap-2 rounded-[4px] bg-[#980E16] px-8 py-3 text-sm font-semibold text-white hover:bg-[#7D0B12] disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : "Load More Articles"}
              </button>
            </div>
          )}
        </Container>
      </section>

      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
    </>
  );
}

export default BlogListPage;
