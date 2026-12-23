import { resolveBlogImageUrl } from "../../services/blogService";

function BlogContentRenderer({ blocks = [], legacyContent = "" }) {
  const visibleBlocks = (blocks || []).filter((b) => b && b.isVisible !== false);

  if (visibleBlocks.length === 0) {
    if (!legacyContent) return null;
    return (
      <div
        className="prose prose-slate max-w-none leading-[1.8] text-[#414854] prose-headings:font-heading prose-headings:text-[#171717] prose-blockquote:border-l-[#980E16] prose-blockquote:bg-[#F5F6F8] prose-blockquote:py-2 prose-blockquote:px-4"
        dangerouslySetInnerHTML={{ __html: legacyContent }}
      />
    );
  }

  return (
    <div className="space-y-8">
      {visibleBlocks.map((block, idx) => {
        const key = block.id || `block-${idx}`;

        if (block.type === "headingDescription") {
          return (
            <section key={key} className="space-y-4">
              {block.heading && (
                <h2 className="font-heading text-[24px] font-semibold leading-[1.35] text-[#171717] md:text-[28px]">
                  {block.heading}
                </h2>
              )}
              {(block.paragraphs || []).map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[16px] leading-[1.8] text-[#414854] md:text-[17px]"
                >
                  {p}
                </p>
              ))}
            </section>
          );
        }

        if (block.type === "paragraph") {
          return (
            <p
              key={key}
              className="text-[16px] leading-[1.8] text-[#414854] md:text-[17px]"
            >
              {block.text}
            </p>
          );
        }

        if (block.type === "image") {
          if (!block.imageUrl) return null;
          return (
            <figure key={key} className="my-7 overflow-hidden rounded-xl bg-[#F5F6F8]">
              <img
                src={resolveBlogImageUrl(block.imageUrl)}
                alt={block.altText || block.caption || "Article visual"}
                className={`w-full rounded-xl ${
                  block.fit === "contain" ? "max-h-[520px] object-contain p-2" : "object-cover"
                }`}
              />
              {block.caption && (
                <figcaption className="px-4 py-2.5 text-xs text-[#6B7280]">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          );
        }

        if (block.type === "imageText") {
          const isLeft = block.imagePosition !== "right";
          return (
            <div
              key={key}
              className="grid grid-cols-1 items-center gap-6 md:grid-cols-12"
            >
              <div
                className={`overflow-hidden rounded-xl bg-[#F5F6F8] md:col-span-5 ${
                  isLeft ? "md:order-1" : "md:order-2"
                }`}
              >
                {block.imageUrl && (
                  <img
                    src={resolveBlogImageUrl(block.imageUrl)}
                    alt={block.altText || block.heading || ""}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div
                className={`space-y-3 md:col-span-7 ${
                  isLeft ? "md:order-2" : "md:order-1"
                }`}
              >
                {block.heading && (
                  <h3 className="font-heading text-[20px] font-semibold text-[#171717] md:text-[22px]">
                    {block.heading}
                  </h3>
                )}
                <p className="text-[16px] leading-[1.8] text-[#414854]">
                  {block.description}
                </p>
              </div>
            </div>
          );
        }

        if (block.type === "bulletList") {
          return (
            <div key={key} className="space-y-3">
              {block.heading && (
                <h2 className="font-heading text-[22px] font-semibold text-[#171717] md:text-[26px]">
                  {block.heading}
                </h2>
              )}
              <ul className="space-y-2.5 pl-5">
                {(block.items || []).map((item, iIdx) => (
                  <li
                    key={iIdx}
                    className="list-disc text-[16px] leading-[1.7] text-[#414854] marker:text-[#980E16]"
                  >
                    {typeof item === "string" ? item : item.title}
                  </li>
                ))}
              </ul>
            </div>
          );
        }

        if (block.type === "numberedList") {
          return (
            <div key={key} className="space-y-4">
              {block.heading && (
                <h2 className="font-heading text-[22px] font-semibold text-[#171717] md:text-[26px]">
                  {block.heading}
                </h2>
              )}
              <ol className="space-y-4">
                {(block.items || []).map((item, iIdx) => {
                  const title = typeof item === "string" ? item : item.title;
                  const desc = typeof item === "string" ? "" : item.description;
                  return (
                    <li key={iIdx} className="flex items-start gap-3.5">
                      <span className="font-heading text-lg font-bold text-[#980E16]">
                        {String(iIdx + 1).padStart(2, "0")}.
                      </span>
                      <div>
                        <p className="font-heading text-[16px] font-semibold text-[#171717]">
                          {title}
                        </p>
                        {desc && (
                          <p className="mt-1 text-[15px] leading-relaxed text-[#414854]">
                            {desc}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={key}
              className="my-7 rounded-r-lg border-l-4 border-[#980E16] bg-[#F5F6F8] px-6 py-5 text-[18px] font-medium leading-relaxed text-[#172033]"
            >
              &ldquo;{block.text}&rdquo;
            </blockquote>
          );
        }

        if (block.type === "specsTable") {
          return (
            <div key={key} className="space-y-3">
              {block.heading && (
                <h3 className="font-heading text-[20px] font-semibold text-[#171717]">
                  {block.heading}
                </h3>
              )}
              <div className="overflow-x-auto rounded-lg border border-[#E8ECF1]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E8ECF1] bg-[#F5F6F8] text-xs font-semibold text-[#171717] uppercase">
                    <tr>
                      <th className="px-4 py-3">Parameter</th>
                      <th className="px-4 py-3">Specification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF0F4]">
                    {(block.rows || []).map((row, rIdx) => (
                      <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-[#F9FAFB]" : "bg-white"}>
                        <td className="px-4 py-3 font-medium text-[#171717]">
                          {row.label}
                        </td>
                        <td className="px-4 py-3 text-[#414854]">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        if (block.type === "divider") {
          return <hr key={key} className="my-6 border-[#E8ECF1]" />;
        }

        return null;
      })}
    </div>
  );
}

export default BlogContentRenderer;
