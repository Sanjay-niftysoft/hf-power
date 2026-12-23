import { ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZES = [5, 10, 15, 20];

function AdminPagination({
  page = 1,
  limit = 10,
  total = 0,
  totalPages = 1,
  onPageChange,
  onLimitChange,
}) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECF1] bg-white px-4 py-3 text-sm">
      <div className="flex items-center gap-3 text-[#6B7280]">
        <label className="flex items-center gap-2">
          <span>Show</span>
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="h-9 rounded-lg border border-[#E8ECF1] bg-white px-2.5 text-sm font-medium text-[#172033] outline-none focus:border-[#980E16]"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <span>
          Showing <strong className="text-[#172033]">{start}–{end}</strong> of{" "}
          <strong className="text-[#172033]">{total}</strong>
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#E8ECF1] bg-white px-3 text-sm font-medium text-[#414854] hover:bg-[#F6F8FA] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`h-9 min-w-[36px] cursor-pointer rounded-lg px-2.5 text-sm font-semibold transition-colors ${
              p === page
                ? "bg-[#980E16] text-white"
                : "border border-[#E8ECF1] bg-white text-[#414854] hover:bg-[#F6F8FA]"
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#E8ECF1] bg-white px-3 text-sm font-medium text-[#414854] hover:bg-[#F6F8FA] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default AdminPagination;
