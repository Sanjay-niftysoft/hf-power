import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import AdminPagination from "../components/admin/AdminPagination";
import Loader from "../components/common/Loader";
import {
  createCatalogService,
  resolveCatalogImageUrl,
} from "../services/catalogService";
import { homeBannerService } from "../services/homeBannerService";

function AdminCatalogList({ type = "products" }) {
  const isProduct = type === "products";
  const singular = isProduct ? "Product" : "Application";
  const plural = isProduct ? "Products" : "Applications";
  const service = createCatalogService(type);
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [orderDirty, setOrderDirty] = useState(false);

  // Home Banner (Applications only — select exactly 3 published)
  const [bannerIds, setBannerIds] = useState([]);
  const [bannerDirty, setBannerDirty] = useState(false);
  const [bannerSaving, setBannerSaving] = useState(false);
  const [bannerInvalidCount, setBannerInvalidCount] = useState(0);

  useEffect(() => {
    if (isProduct) return;
    let active = true;
    homeBannerService
      .getAdmin()
      .then((res) => {
        if (!active) return;
        setBannerIds(Array.isArray(res?.applicationIds) ? res.applicationIds : []);
        setBannerInvalidCount(Number(res?.invalidCount || 0));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isProduct]);

  const handleToggleBanner = (item) => {
    const id = String(item._id);
    const exists = bannerIds.includes(id);
    if (exists) {
      setBannerIds((prev) => prev.filter((x) => x !== id));
      setBannerDirty(true);
      return;
    }
    if (!item.isPublished) {
      toast.error("Only published applications can be added to the Home Banner.");
      return;
    }
    if (bannerIds.length >= 3) {
      toast.error("Maximum 3 applications can be selected for the Home Banner.");
      return;
    }
    setBannerIds((prev) => [...prev, id]);
    setBannerDirty(true);
  };

  const moveBannerOrder = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= bannerIds.length) return;
    const next = [...bannerIds];
    [next[idx], next[target]] = [next[target], next[idx]];
    setBannerIds(next);
    setBannerDirty(true);
  };

  const handleSaveBanner = async () => {
    if (bannerIds.length !== 3) {
      toast.error("Please select exactly 3 published applications before saving.");
      return;
    }
    setBannerSaving(true);
    try {
      await homeBannerService.updateAdmin(bannerIds);
      setBannerDirty(false);
      setBannerInvalidCount(0);
      toast.success("Home Banner selection saved.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to save Home Banner selection."
      );
    } finally {
      setBannerSaving(false);
    }
  };
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await service.listAdmin({ search, status, page, limit });
      setItems(res.items || []);
      if (res.pagination) setPagination(res.pagination);
      setStats(res.stats || { total: 0, published: 0, draft: 0 });
      setOrderDirty(false);
    } catch {
      toast.error(`Failed to load ${plural.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, search, status, page, limit]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleToggleStatus = async (item) => {
    try {
      const res = await service.toggleStatus(item._id, !item.isPublished);
      toast.success(res.message);
      loadAll();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleToggleHomepage = async (item) => {
    const turningOn = !item.showOnHomepage;
    if (turningOn) {
      const currentCount = items.filter((i) => i.showOnHomepage).length;
      if (currentCount >= 3) {
        toast.error(
          "Maximum 3 applications can be shown on the Home page. Turn one off first."
        );
        return;
      }
    }
    try {
      await service.update(item._id, { showOnHomepage: turningOn });
      toast.success(
        turningOn
          ? `"${item.name}" added to Home page.`
          : `"${item.name}" removed from Home page.`
      );
      loadAll();
    } catch {
      toast.error("Failed to update Home page visibility.");
    }
  };

  const handleDuplicate = async (item) => {
    try {
      const res = await service.duplicate(item._id);
      toast.success(res.message);
      loadAll();
    } catch {
      toast.error("Failed to duplicate record.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await service.remove(deleteTarget._id);
      toast.success(`${singular} deleted.`);
      setDeleteTarget(null);
      loadAll();
    } catch {
      toast.error(`Failed to delete ${singular.toLowerCase()}.`);
    } finally {
      setDeleting(false);
    }
  };

  const moveItem = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = items.slice();
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setItems(next);
    setOrderDirty(true);
  };

  const handleSaveOrder = async () => {
    try {
      await service.reorder(items.map((i) => i._id));
      toast.success("Display order saved.");
      setOrderDirty(false);
      loadAll();
    } catch {
      toast.error("Failed to save order.");
    }
  };

  return (
    <AdminLayout title={`${plural} Management`}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#171717]">
              {plural} Management
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Add, edit, reorder, publish and manage website{" "}
              {plural.toLowerCase()}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/admin/${type}/add`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#980E16] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#780B12]"
            >
              <Plus className="h-4 w-4" /> Add {singular}
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: `Total ${plural}`, value: stats.total },
            { label: "Published", value: stats.published },
            { label: "Drafts", value: stats.draft },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-xs"
            >
              <p className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                {c.label}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#171717]">
                {c.value}
              </p>
            </div>
          ))}
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${singular.toLowerCase()} by name...`}
              className="h-10 w-full rounded-lg border border-[#E5E7EB] pr-3 pl-9 text-sm outline-none focus:border-[#980E16]"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {orderDirty && (
          <div className="flex items-center justify-between rounded-xl border border-[#980E16]/30 bg-[#980E16]/5 px-4 py-3">
            <span className="text-sm font-medium text-[#171717]">
              Unsaved display order changes.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={loadAll}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveOrder}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#980E16] px-3 py-1.5 text-sm font-semibold text-white"
              >
                <CheckCircle2 className="h-4 w-4" /> Save Order
              </button>
            </div>
          </div>
        )}

        {/* Home Banner Selection Bar (Applications only) */}
        {!isProduct && (
          <div className="rounded-xl border border-[#E8ECF1] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-heading text-sm font-bold text-[#171717]">
                    Home Hero Banner Selection
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      bannerIds.length === 3
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : "bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {bannerIds.length}/3 Selected
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  Choose exactly 3 published applications to display in the Home Page Hero Banner.
                </p>
                {bannerInvalidCount > 0 && (
                  <p className="mt-1 text-xs font-semibold text-[#980E16]">
                    {bannerInvalidCount} previously selected application(s) were unpublished or deleted. Please select a replacement and save.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleSaveBanner}
                disabled={bannerSaving || bannerIds.length !== 3}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#980E16] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7D0B12] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {bannerSaving ? "Saving..." : "Save Banner Selection"}
              </button>
            </div>

            {bannerIds.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-[#EDF0F4] pt-3">
                {bannerIds.map((id, idx) => {
                  const found = items.find((i) => String(i._id) === id);
                  return (
                    <div
                      key={id}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#E8ECF1] bg-[#F9FAFB] px-2.5 py-1.5 text-xs font-medium text-[#171717]"
                    >
                      <span className="font-bold text-[#980E16]">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <span className="max-w-[180px] truncate">
                        {found?.name || "Selected App"}
                      </span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveBannerOrder(idx, -1)}
                        title="Move earlier"
                        className="cursor-pointer px-0.5 text-[#414854] hover:text-[#980E16] disabled:opacity-30"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        disabled={idx === bannerIds.length - 1}
                        onClick={() => moveBannerOrder(idx, 1)}
                        title="Move later"
                        className="cursor-pointer px-0.5 text-[#414854] hover:text-[#980E16] disabled:opacity-30"
                      >
                        →
                      </button>
                    </div>
                  );
                })}
                {bannerDirty && (
                  <span className="self-center text-[11px] font-semibold text-[#B45309]">
                    Unsaved changes
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="py-12">
            <Loader />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white py-16 text-center">
            <p className="font-semibold text-[#171717]">
              No {plural.toLowerCase()} found.
            </p>
            <Link
              to={`/admin/${type}/add`}
              className="mt-4 inline-block rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white"
            >
              Add First {singular}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#6B7280] uppercase">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Thumbnail</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">URL Slug</th>
                  <th className="px-4 py-3">Images</th>
                  <th className="px-4 py-3">FAQs</th>
                  {!isProduct && <th className="px-4 py-3">Home Page</th>}
                  {!isProduct && <th className="px-4 py-3">Home Banner</th>}
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {items.map((item, idx) => {
                  const thumb =
                    item.images?.find((i) => i.isMain)?.imageUrl ||
                    item.images?.[0]?.imageUrl ||
                    "";
                  return (
                    <tr key={item._id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <span className="w-6 font-semibold text-[#171717]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            className="cursor-pointer rounded p-1 text-[#6B7280] hover:bg-[#E5E7EB] disabled:opacity-30"
                            title="Move Up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            className="cursor-pointer rounded p-1 text-[#6B7280] hover:bg-[#E5E7EB] disabled:opacity-30"
                            title="Move Down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {thumb ? (
                          <img
                            src={resolveCatalogImageUrl(thumb)}
                            alt={item.name}
                            className="h-12 w-16 rounded-lg border border-[#E5E7EB] bg-white object-contain p-1"
                          />
                        ) : (
                          <div className="h-12 w-16 rounded-lg bg-[#F5F6F8]" />
                        )}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#171717]">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#6B7280]">
                        /{type}/{item.slug}
                      </td>
                      <td className="px-4 py-3 text-[#414854]">
                        {item.images?.length || 0}
                      </td>
                      <td className="px-4 py-3 text-[#414854]">
                        {item.faqs?.length || 0}
                      </td>
                      {!isProduct && (
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleHomepage(item)}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                              item.showOnHomepage
                                ? "bg-[#980E16] text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                          >
                            {item.showOnHomepage ? "ON" : "OFF"}
                          </button>
                        </td>
                      )}
                      {!isProduct && (
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleBanner(item)}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors ${
                              bannerIds.includes(String(item._id))
                                ? "bg-[#980E16] text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                          >
                            {bannerIds.includes(String(item._id)) ? "ON" : "OFF"}
                          </button>
                        </td>
                      )}
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            item.isPublished
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/${type}/${item.slug}`}
                            target="_blank"
                            className="rounded p-1.5 text-[#414854] hover:bg-[#F5F6F8]"
                            title="View Live"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/admin/${type}/edit/${item._id}`)
                            }
                            className="cursor-pointer rounded p-1.5 text-[#414854] hover:bg-[#F5F6F8]"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(item)}
                            className="cursor-pointer rounded p-1.5 text-[#414854] hover:bg-[#F5F6F8]"
                            title="Duplicate"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(item)}
                            className="cursor-pointer rounded p-1.5 text-[#414854] hover:bg-[#F5F6F8]"
                            title={item.isPublished ? "Unpublish" : "Publish"}
                          >
                            {item.isPublished ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="cursor-pointer rounded p-1.5 text-[#980E16] hover:bg-[#980E16]/10"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <AdminPagination
              page={pagination.page}
              limit={limit}
              total={pagination.total}
              totalPages={pagination.totalPages}
              onPageChange={(p) => setPage(p)}
              onLimitChange={(l) => {
                setLimit(l);
                setPage(1);
              }}
            />
          </div>
        )}
      </div>

      {/* Delete Confirmation Popup */}
      {deleteTarget && (
        <div
          onClick={() => !deleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="font-heading text-lg font-bold text-[#171717]">
              Delete {singular}?
            </h3>
            <p className="mt-1 text-sm text-[#6B7280]">
              Are you sure you want to delete &ldquo;{deleteTarget.name}&rdquo;?
              This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
              >
                {deleting ? "Deleting..." : `Delete ${singular}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminCatalogList;
