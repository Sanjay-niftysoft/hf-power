import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import AdminPagination from "../components/admin/AdminPagination";
import Loader from "../components/common/Loader";
import {
  clientService,
  resolveClientLogoUrl,
} from "../services/clientService";

function AdminClients() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    pageCount: 0,
    marqueeCount: 0,
  });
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

  // Add / Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [companyName, setCompanyName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [displayOrder, setDisplayOrder] = useState("");
  const [showOnClientsPage, setShowOnClientsPage] = useState(true);
  const [showInMarquee, setShowInMarquee] = useState(true);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);

  // Settings Modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({
    heroHeading: "Our Clients",
    eyebrow: "OUR CLIENTS",
    heading: "Our",
    highlightedHeading: "Valuable Clients",
    description: "",
    showCompanyNames: false,
    marqueeHeading: "Our Valuable Clients",
    marqueeSpeed: 65,
    pauseOnHover: true,
    showViewAllButton: true,
    isVisible: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        clientService.list({ search, status, page, limit }),
        clientService.getStats(),
      ]);
      setItems(listRes.items || []);
      if (listRes.pagination) setPagination(listRes.pagination);
      setStats(
        statsRes.stats || {
          total: 0,
          published: 0,
          draft: 0,
          pageCount: 0,
          marqueeCount: 0,
        }
      );
      setOrderDirty(false);
    } catch {
      toast.error("Failed to load clients.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, limit]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openAdd = () => {
    setEditing(null);
    setCompanyName("");
    setWebsiteUrl("");
    setAltText("");
    setDisplayOrder("");
    setShowOnClientsPage(true);
    setShowInMarquee(true);
    setFile(null);
    setPreviewUrl("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setCompanyName(item.companyName || "");
    setWebsiteUrl(item.websiteUrl || "");
    setAltText(item.altText || "");
    setDisplayOrder(String(item.displayOrder || ""));
    setShowOnClientsPage(item.showOnClientsPage !== false);
    setShowInMarquee(item.showInMarquee !== false);
    setFile(null);
    setPreviewUrl(resolveClientLogoUrl(item.logoUrl));
    setFormOpen(true);
  };

  const openSettings = async () => {
    try {
      const res = await clientService.getSettings();
      if (res.settings) setSettings(res.settings);
      setSettingsOpen(true);
    } catch {
      toast.error("Failed to load settings.");
    }
  };

  const applyFile = (f) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) {
      toast.error("Only PNG, WebP, JPG, or AVIF logos are allowed.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Logo must be 5 MB or smaller.");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    if (!companyName) {
      setCompanyName(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    }
  };

  const handleSave = async (publishFlag) => {
    if (!companyName.trim()) {
      toast.error("Company name is required.");
      return;
    }
    if (!editing && !file) {
      toast.error("Client logo is required.");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("companyName", companyName.trim());
      fd.append("websiteUrl", websiteUrl.trim());
      fd.append("altText", (altText || `${companyName} logo`).trim());
      if (displayOrder) fd.append("displayOrder", displayOrder);
      fd.append("isPublished", String(publishFlag));
      fd.append("showOnClientsPage", String(showOnClientsPage));
      fd.append("showInMarquee", String(showInMarquee));
      if (file) fd.append("logo", file);

      if (editing) {
        await clientService.update(editing._id, fd);
        toast.success("Client updated.");
      } else {
        await clientService.create(fd);
        toast.success("Client added.");
      }
      setFormOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save client.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await clientService.toggleStatus(item._id, !item.isPublished);
      toast.success(res.message);
      loadAll();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleToggleVisibility = async (item, field) => {
    try {
      await clientService.updateVisibility(item._id, {
        [field]: !item[field],
      });
      loadAll();
    } catch {
      toast.error("Failed to update visibility.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await clientService.remove(deleteTarget._id);
      toast.success("Client deleted.");
      setDeleteTarget(null);
      loadAll();
    } catch {
      toast.error("Failed to delete client.");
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
      await clientService.reorder(items.map((i) => i._id));
      toast.success("Display order saved.");
      setOrderDirty(false);
      loadAll();
    } catch {
      toast.error("Failed to save order.");
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await clientService.updateSettings(settings);
      toast.success("Settings saved.");
      setSettingsOpen(false);
    } catch {
      toast.error("Failed to save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <AdminLayout title="Clients Management">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#171717]">
              Clients Management
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Manage client logos, website links, display order and visibility.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openSettings}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8]"
            >
              <Settings className="h-4 w-4" /> Section Settings
            </button>
            <Link
              to="/clients"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8]"
            >
              <ExternalLink className="h-4 w-4" /> Preview Clients Page
            </Link>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#980E16] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#780B12]"
            >
              <Plus className="h-4 w-4" /> Add Client
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { label: "Total Clients", value: stats.total },
            { label: "Published", value: stats.published },
            { label: "Drafts", value: stats.draft },
            { label: "Clients Page", value: stats.pageCount },
            { label: "Marquee", value: stats.marqueeCount },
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
              placeholder="Search client by company name..."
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

        {/* Table */}
        {loading ? (
          <div className="py-12">
            <Loader />
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#6B7280] uppercase">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Logo</th>
                  <th className="px-4 py-3">Company</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Clients Page</th>
                  <th className="px-4 py-3">Marquee</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {items.map((item, idx) => (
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
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === items.length - 1}
                          onClick={() => moveItem(idx, 1)}
                          className="cursor-pointer rounded p-1 text-[#6B7280] hover:bg-[#E5E7EB] disabled:opacity-30"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <img
                        src={resolveClientLogoUrl(item.thumbnailUrl || item.logoUrl)}
                        alt={item.altText || item.companyName}
                        className="h-10 w-24 rounded border border-[#E5E7EB] bg-white object-contain p-1"
                      />
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#171717]">
                      {item.companyName}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6B7280]">
                      {item.websiteUrl ? (
                        <a
                          href={item.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#980E16] hover:underline"
                        >
                          Visit <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleVisibility(item, "showOnClientsPage")
                        }
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.showOnClientsPage
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.showOnClientsPage ? "ON" : "OFF"}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleVisibility(item, "showInMarquee")
                        }
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.showInMarquee
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {item.showInMarquee ? "ON" : "OFF"}
                      </button>
                    </td>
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
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="cursor-pointer rounded p-1.5 text-[#414854] hover:bg-[#F5F6F8]"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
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
                ))}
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

      {/* Add / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#171717]">
                {editing ? "Edit Client" : "Add Client"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#6B7280] hover:bg-[#F5F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Client Company Name *
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Client Logo {editing ? "(optional)" : "*"}
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    applyFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center ${
                    dragActive
                      ? "border-[#980E16] bg-[#980E16]/5"
                      : "border-[#D1D5DB] bg-[#F9FAFB]"
                  }`}
                >
                  <input
                    id="client-logo-input"
                    type="file"
                    accept="image/png,image/webp,image/jpeg,image/avif"
                    onChange={(e) => applyFile(e.target.files?.[0])}
                    className="sr-only"
                  />
                  {previewUrl ? (
                    <div className="w-full space-y-2">
                      <img
                        src={previewUrl}
                        alt="Logo preview"
                        className="mx-auto h-24 w-full rounded bg-white object-contain p-2"
                      />
                      <label
                        htmlFor="client-logo-input"
                        className="cursor-pointer text-xs font-semibold text-[#980E16] hover:underline"
                      >
                        Replace logo
                      </label>
                    </div>
                  ) : (
                    <label
                      htmlFor="client-logo-input"
                      className="flex cursor-pointer flex-col items-center gap-1.5 py-2"
                    >
                      <Upload className="h-6 w-6 text-[#980E16]" />
                      <span className="text-sm font-semibold text-[#171717]">
                        Drag &amp; drop or browse logo
                      </span>
                      <span className="text-xs text-[#6B7280]">
                        PNG, WebP, JPG, AVIF • Max 5 MB
                      </span>
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Website URL
                </label>
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://www.example.com"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(e.target.value)}
                    placeholder="Auto"
                    className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Alt Text
                  </label>
                  <input
                    type="text"
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                    placeholder="Company Logo"
                    className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="flex items-center gap-2 text-sm text-[#171717]">
                  <input
                    type="checkbox"
                    checked={showOnClientsPage}
                    onChange={(e) => setShowOnClientsPage(e.target.checked)}
                  />
                  Show on Clients Page
                </label>
                <label className="flex items-center gap-2 text-sm text-[#171717]">
                  <input
                    type="checkbox"
                    checked={showInMarquee}
                    onChange={(e) => setShowInMarquee(e.target.checked)}
                  />
                  Show in Scrolling Marquee
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(false)}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-semibold disabled:opacity-60"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : editing
                    ? "Update Client"
                    : "Save & Publish"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Section Settings Modal */}
      {settingsOpen && (
        <div
          onClick={() => setSettingsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="mb-4 font-heading text-lg font-bold text-[#171717]">
              Clients Section Settings
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Eyebrow Text
                </label>
                <input
                  type="text"
                  value={settings.eyebrow}
                  onChange={(e) =>
                    setSettings({ ...settings, eyebrow: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Highlighted Heading
                </label>
                <input
                  type="text"
                  value={settings.highlightedHeading}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      highlightedHeading: e.target.value,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={settings.description}
                  onChange={(e) =>
                    setSettings({ ...settings, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-2.5 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-[#171717]">
                <input
                  type="checkbox"
                  checked={Boolean(settings.showCompanyNames)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      showCompanyNames: e.target.checked,
                    })
                  }
                />
                Show company names below logos
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingSettings}
                onClick={handleSaveSettings}
                className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
              >
                {savingSettings ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </div>
        </div>
      )}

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
              Delete Client?
            </h3>
            <p className="mt-1 text-sm text-[#6B7280]">
              Are you sure you want to delete this client? The logo will be
              removed from the Clients page and scrolling sections.
            </p>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F5F6F8] p-3">
              <img
                src={resolveClientLogoUrl(
                  deleteTarget.thumbnailUrl || deleteTarget.logoUrl
                )}
                alt={deleteTarget.companyName}
                className="h-12 w-20 rounded bg-white object-contain p-1"
              />
              <p className="truncate text-sm font-semibold text-[#171717]">
                {deleteTarget.companyName}
              </p>
            </div>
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
                {deleting ? "Deleting..." : "Delete Client"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminClients;
