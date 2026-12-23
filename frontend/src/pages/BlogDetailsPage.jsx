import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { ArrowUpRight, ChevronRight, Clock, Link2, Search } from "lucide-react";
import toast from "react-hot-toast";
import Container from "../components/common/Container";
import ContactCTA from "../components/home/ContactCTA";
import NotFound from "./NotFound";
import BlogContentRenderer from "../components/blog/BlogContentRenderer";
import BlogTableOfContents from "../components/blog/BlogTableOfContents";
import { getArticleSections } from "../utils/getArticleSections";
import { blogService, resolveBlogImageUrl } from "../services/blogService";
import { galleryService, resolveGalleryImageUrl } from "../services/galleryService";

const styles = `
.bd { --red:#980e16; --ease:cubic-bezier(.2,.7,.2,1); }
.bd-title { text-wrap:balance; animation:bd-rise .7s var(--ease) both; }
.bd-rule { animation:bd-draw .8s var(--ease) .2s both; }
.bd-figure img { transition:transform .9s var(--ease); }
.bd-figure:hover img { transform:scale(1.025); }
.bd-card { transition:border-color .3s, box-shadow .4s var(--ease); }
.bd-card:hover { border-color:#cfd3da; box-shadow:0 18px 40px -24px rgba(15,23,42,.28); }
.bd-bar { width:3px; height:1rem; border-radius:9px; background:var(--red); transition:height .35s var(--ease); }
.bd-card:hover .bd-bar { height:1.5rem; }
.bd-link { transition:color .2s, padding .3s var(--ease); }
.bd-link:hover { padding-left:6px; }
.bd-gallery > a { transition:opacity .3s; }
.bd-gallery:hover > a:not(:hover) { opacity:.55; }
.bd-cta { position:relative; overflow:hidden; isolation:isolate; }
.bd-cta::after { content:""; position:absolute; inset:0; z-index:-1; opacity:0; transition:opacity .5s;
  background:radial-gradient(circle at 100% 0, rgba(190,30,40,.5), transparent 65%); }
.bd-cta:hover::after { opacity:1; }
.bd-related { position:relative; }
.bd-related::after { content:""; position:absolute; left:0; right:0; bottom:0; height:3px; background:var(--red);
  transform:scaleX(0); transform-origin:left; transition:transform .45s var(--ease); }
.bd-related:hover::after { transform:scaleX(1); }
@supports (animation-timeline: scroll()) {
  .bd::before { content:""; position:fixed; inset:0 0 auto; height:3px; z-index:100; background:var(--red);
    transform-origin:left; animation:bd-draw linear both; animation-timeline:scroll(root); }
}
.bd :is(a,button):focus-visible { outline:2px solid var(--red); outline-offset:3px; }
@keyframes bd-draw { from { transform:scaleX(0); } }
@keyframes bd-rise { from { opacity:0; transform:translateY(12px); } }
@media (prefers-reduced-motion: reduce) {
  .bd *, .bd *::after { transition:none !important; animation:none !important; }
}
`;

const card = "bd-card rounded-[14px] border border-[#E8ECF1] bg-white p-6";
const heading = "mb-4 flex items-center gap-2 font-heading text-lg font-semibold text-[#111111]";

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function BlogDetailsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { onOpenEnquiry } = useOutletContext() || {};

  const [blog, setBlog] = useState(null);
  const [related, setRelated] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topPosts, setTopPosts] = useState([]);
  const [galleryThumbs, setGalleryThumbs] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("");
  const [readingProgress, setReadingProgress] = useState(0);
  const articleRef = useRef(null);

  const sections = useMemo(
    () => (blog?.content ? getArticleSections(blog.content) : []),
    [blog?.content]
  );

  useEffect(() => {
    const tocIds = sections.filter((s) => s.title).map((s) => s.id);
    if (!tocIds.length) return undefined;
    setActiveSectionId(tocIds[0]);

    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight * 0.6);
      const passed = Math.min(total, Math.max(0, -rect.top + 120));
      setReadingProgress(Math.round((passed / total) * 100));

      let current = tocIds[0];
      for (const id of tocIds) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= 160) {
          current = id;
        }
      }
      setActiveSectionId(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    Promise.all([
      blogService.getBySlug(slug),
      blogService.getRelated(slug),
      blogService.getCategories(),
      blogService.getTopPosts(),
      galleryService.getPublic().catch(() => ({ items: [] })),
    ])
      .then(([bRes, rRes, cRes, tRes, gRes]) => {
        if (!active) return;
        if (!bRes?.item) {
          setNotFound(true);
          return;
        }
        setBlog(bRes.item);
        document.title =
          bRes.item.seo?.metaTitle || `${bRes.item.title} | HF Power Blog`;
        setRelated(rRes?.items || []);
        setCategories(cRes?.items || []);
        setTopPosts((tRes?.items || []).filter((p) => p.slug !== slug));
        setGalleryThumbs((gRes?.items || []).slice(0, 6));
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="bg-white py-24 text-center text-sm text-[#374151]">
        Loading article...
      </section>
    );
  }
  if (notFound || !blog) return <NotFound />;

  const copyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="bd blog-details-page bg-white">
      <style>{styles}</style>

      {/* Hero matching Our Clients */}
      <section
        className="blog-details-hero relative flex h-[150px] w-full items-center overflow-hidden md:h-[180px] lg:h-[200px]"
        style={{
          background:
            "radial-gradient(circle at center, #F5F6F8 0%, #E5E7EB 55%, #D1D5DB 100%)",
        }}
      >
        <Container className="relative z-10">
          <div className="mx-auto max-w-5xl text-center">
            <h1
              className="bd-title font-heading font-bold leading-tight tracking-[-0.02em] text-black"
              style={{ fontSize: "clamp(1.5rem, 3.2vw, 2.5rem)" }}
            >
              {blog.title}
            </h1>
            <div className="bd-rule mx-auto mt-2.5 h-[2px] w-10 bg-[#980E16]" />
          </div>
        </Container>
      </section>

      {/* Two-column layout */}
      <section className="bg-[#F5F6F8] py-12 md:py-14">
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <article ref={articleRef} className="min-w-0 space-y-6">
              {blog.featuredImage?.imageUrl && (
                <figure className="bd-figure overflow-hidden rounded-[16px] border border-[#E8ECF1] bg-white shadow-[0_2px_5px_rgba(15,23,42,0.025),0_8px_24px_rgba(15,23,42,0.035)]">
                  <img
                    src={resolveBlogImageUrl(blog.featuredImage.imageUrl)}
                    alt={blog.featuredImage.altText || blog.title}
                    className="aspect-[16/9] w-full object-contain"
                  />
                  {blog.featuredImage.caption && (
                    <figcaption className="relative border-t border-[#E8ECF1] bg-white px-4 py-2.5 text-xs text-[#374151]">
                      {blog.featuredImage.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {sections.length > 0 ? (
                sections.map((sec) => (
                  <section
                    key={sec.id}
                    id={sec.id}
                    className="blog-article-section blog-article-content"
                    dangerouslySetInnerHTML={{ __html: sec.html }}
                  />
                ))
              ) : (
                <section className="blog-article-section blog-article-content">
                  <BlogContentRenderer
                    blocks={blog.contentBlocks}
                    legacyContent={blog.content}
                  />
                </section>
              )}

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E7EB] pt-6">
                <div className="flex flex-wrap gap-2">
                  {(blog.tags || []).map((tag) => (
                    <Link
                      key={tag}
                      to={`/blog?search=${encodeURIComponent(tag)}`}
                      className="rounded-md border border-[#E5E7EB] bg-[#F5F6F8] px-3 py-1 text-xs font-medium text-[#181818] transition-colors hover:border-[#980E16] hover:bg-[#980E16] hover:text-white"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </div>
            </article>

            <aside className="blog-sidebar space-y-6 lg:sticky lg:top-24">
              <BlogTableOfContents
                sections={sections}
                activeId={activeSectionId}
                progress={readingProgress}
              />
              <div className={card}>
                <h3 className={heading}><span className="bd-bar" />Categories</h3>
                <ul className="divide-y divide-[#E5E7EB]">
                  {categories.map((cat) => (
                    <li key={cat._id}>
                      <Link
                        to={`/blog?category=${cat.slug}`}
                        className="bd-link flex items-center justify-between py-2.5 text-sm font-medium text-[#181818] hover:text-[#980E16]"
                      >
                        <span>{cat.name}</span>
                        <span className="rounded-full bg-[#F5F6F8] px-2 py-0.5 text-xs font-semibold text-[#374151]">
                          {cat.count}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = searchInput.trim();
                  navigate(q ? `/blog?search=${encodeURIComponent(q)}` : "/blog");
                }}
                className="relative"
              >
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search articles..."
                  className="h-12 w-full rounded-[10px] border border-[#E5E7EB] bg-white pr-10 pl-4 text-[15px] text-[#171717] outline-none transition-all focus:border-[#980E16] focus:ring-2 focus:ring-[#980E16]/10"
                />
                <button
                  type="submit"
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#374151] hover:text-[#980E16]"
                  aria-label="Search blog"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>

              {topPosts.length > 0 && (
                <div className={card}>
                  <h3 className={heading}><span className="bd-bar" />Top Posts</h3>
                  <ol className="divide-y divide-[#E5E7EB]">
                    {topPosts.map((p, idx) => (
                      <li key={p._id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="font-heading text-xl font-bold leading-none text-[#980E16]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <Link
                          to={`/blog/${p.slug}`}
                          className="bd-link text-sm font-semibold leading-snug text-[#181818] hover:text-[#980E16]"
                        >
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {galleryThumbs.length > 0 && (
                <div className={card}>
                  <h3 className={heading}><span className="bd-bar" />Our Gallery</h3>
                  <div
                    className={`bd-gallery grid gap-2.5 ${
                      galleryThumbs.length === 1
                        ? "grid-cols-1"
                        : galleryThumbs.length === 2
                          ? "grid-cols-2"
                          : "grid-cols-3"
                    }`}
                  >
                    {galleryThumbs.map((g) => (
                      <Link key={g._id} to="/gallery" className="aspect-square overflow-hidden rounded-lg bg-white">
                        <img
                          src={resolveGalleryImageUrl(g.thumbnailUrl || g.imageUrl)}
                          alt={g.altText || g.title}
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                        />
                      </Link>
                    ))}
                  </div>
                  <Link to="/gallery" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#980E16] hover:underline">
                    View Gallery <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}

              <div
                className="bd-cta blog-sidebar-cta rounded-[16px] p-7 text-white"
                style={{ background: "linear-gradient(135deg, #414854 0%, #2F3948 100%)" }}
              >
                <h3 className="font-heading text-[21px] font-semibold leading-[1.35] text-white">
                  Need an Induction Heating Solution?
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-white">
                  Discuss your equipment or manufacturing requirements with our engineering team.
                </p>
                <Link
                  to="/contact-us"
                  className="mt-5 inline-flex h-[46px] items-center gap-2 rounded-[8px] bg-[#980E16] px-5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#7D0B12]"
                >
                  Request a Quote <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
    </div>
  );
}

export default BlogDetailsPage;