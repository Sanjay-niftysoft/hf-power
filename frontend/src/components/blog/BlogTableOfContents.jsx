import { ListTree } from "lucide-react";

function BlogTableOfContents({ sections = [], activeId, progress = 0 }) {
  const tocItems = sections.filter((s) => s.title);
  if (!tocItems.length) return null;

  const handleClick = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 108;
    window.scrollTo({ top, behavior: "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  };

  return (
    <div className="rounded-[16px] border border-[#E8ECF1] bg-white p-6 shadow-[0_4px_18px_rgba(15,23,42,0.05)]">
      <div className="mb-3 flex items-center gap-2">
        <ListTree className="h-5 w-5 text-[#980E16]" />
        <h3 className="font-heading text-[19px] font-semibold text-[#111111]">
          On This Page
        </h3>
      </div>

      {/* Reading Progress */}
      <div className="mb-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#374151]">
          <span>Reading Progress</span>
          <span className="text-[#980E16]">{progress}%</span>
        </div>
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#E8ECF1]">
          <div
            className="h-full rounded-full bg-[#980E16] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Section Links */}
      <nav aria-label="Table of contents" className="space-y-1">
        {tocItems.map((sec, idx) => {
          const isActive = activeId === sec.id;
          return (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={(e) => handleClick(e, sec.id)}
              className={`flex items-start gap-2.5 rounded-lg border-l-[3px] px-3 py-2.5 text-[14px] leading-snug transition-all duration-200 ${
                isActive
                  ? "border-[#980E16] bg-[#FFF1F2] font-semibold text-[#980E16]"
                  : "border-transparent font-medium text-[#252525] hover:bg-[#F5F6F8] hover:text-[#980E16]"
              }`}
            >
              <span
                className={`shrink-0 font-heading text-xs font-bold ${
                  isActive ? "text-[#980E16]" : "text-[#6B7280]"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span>{sec.title}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}

export default BlogTableOfContents;
