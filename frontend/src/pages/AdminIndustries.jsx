import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Grid2x2,
  List,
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
import IndustryPanel from "../components/industries/IndustryPanel";
import {
  getIndustryIcon,
  INDUSTRY_ICON_NAMES,
} from "../components/industries/industryIcons";
import {
  industryService,
  resolveIndustryImageUrl,
} from "../services/industryService";

function AdminIndustries() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("table");

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("order");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  // Reorder
  const [orderDirty, setOrderDirty] = useState(false);

  // Section Settings Modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [eyebrow, setEyebrow] = useState("OUR INDUSTRIES");
  const [heading, setHeading] = useState("Serving Key");
  const [highlightedHeading, setHighlightedHeading] = useState(
    "Manufacturing Sectors"
  );
  const [isVisible, setIsVisible] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Add / Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [iconName, setIconName] = useState("Layers");
  const [iconSearch, setIconSearch] = useState("");
  const [displayOrder, setDisplayOrder] = useState("");
  const [showOnHomepage, setShowOnHomepage] = useState(true);
  const [homepageOrder, setHomepageOrder] = useState("");
  const [homepageDescription, setHomepageDescription] = useState("");
  const [homepageImage, setHomepageImage] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [layoutType, setLayoutType] = useState("standard");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        industryService.list({ search, status, sort, page, limit }),
        industryService.getStats(),
      ]);
      setItems(listRes.items || []);
      if (listRes.pagination) setPagination(listRes.pagination);
      setStats(statsRes.stats || { total: 0, published: 0, draft: 0 });
      setOrderDirty(false);
    } catch {
      toast.error("Failed to load industries.");
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page, limit]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openSettings = async () => {
    try {
      const res = await industryService.getSettings();
      const s = res.settings || {};
      setEyebrow(s.eyebrow || "OUR INDUSTRIES");
      setHeading(s.heading || "Serving Key");
      setHighlightedHeading(s.highlightedHeading || "Manufacturing Sectors");
      setIsVisible(s.isVisible !== false);
      setSettingsOpen(true);
    } catch {
      toast.error("Failed to load section settings.");
    }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await industryService.updateSettings({
        eyebrow,
        heading,
        highlightedHeading,
        isVisible,
      });
      toast.success("Section settings updated.");
      setSettingsOpen(false);
    } catch {
      toast.error("Failed to save section settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setDescription("");
    setImageAlt("");
    setIconName("Layers");
    setIconSearch("");
    setDisplayOrder("");
    setShowOnHomepage(true);
    setHomepageOrder("");
    setHomepageDescription("");
    setHomepageImage("");
    setIsFeatured(false);
    setLayoutType("standard");
    setFile(null);
    setPreviewUrl("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setTitle(item.title || "");
    setDescription(item.description || "");
    setImageAlt(item.imageAlt || "");
    setIconName(item.iconName || "Layers");
    setIconSearch("");
    setDisplayOrder(String(item.displayOrder || ""));
    setShowOnHomepage(item.showOnHomepage !== false);
    setHomepageOrder(item.homepageOrder ? String(item.homepageOrder) : "");
    setHomepageDescription(item.homepageDescription || "");
    setHomepageImage(item.homepageImage || "");
    setIsFeatured(Boolean(item.isFeatured));
    setLayoutType(item.layoutType || "standard");
    setFile(null);
    setPreviewUrl(resolveIndustryImageUrl(item.imageUrl));
    setFormOpen(true);
  };

  const applySelectedFile = (f) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) {
      toast.error("Only PNG, WebP, JPG, JPEG, or AVIF images are allowed.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const handleSubmitForm = async (publishFlag) => {
    if (!title.trim()) {
      toast.error("Industry title is required.");
      return;
    }
    if (!description.trim()) {
      toast.error("Short description is required.");
      return;
    }
    if (!editing && !file) {
      toast.error("Industry image is required.");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("imageAlt", (imageAlt || title).trim());
      fd.append("iconName", iconName);
      fd.append("layoutType", layoutType);
      if (displayOrder) fd.append("displayOrder", displayOrder);
      fd.append("showOnHomepage", String(showOnHomepage));
      fd.append("homepageOrder", homepageOrder || "0");
      fd.append("homepageDescription", homepageDescription);
      fd.append("homepageImage", homepageImage);
      fd.append("isFeatured", String(isFeatured));
      fd.append("isPublished", String(publishFlag));
      if (file) fd.append("image", file);

      if (editing) {
        await industryService.update(editing._id, fd);
        toast.success("Industry updated.");
      } else {
        await industryService.create(fd);
        toast.success("Industry created.");
      }
      setFormOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save industry.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await industryService.toggleStatus(item._id, !item.isPublished);
      toast.success(res.message);
      loadAll();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await industryService.remove(deleteTarget._id);
      toast.success("Industry deleted.");
      setDeleteTarget(null);
      loadAll();
    } catch {
      toast.error("Failed to delete industry.");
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
      await industryService.reorder(items.map((i) => i._id));
      toast.success("Display order saved.");
      setOrderDirty(false);
      loadAll();
    } catch {
      toast.error("Failed to save order.");
    }
  };

  const filteredIcons = INDUSTRY_ICON_NAMES.filter((name) =>
    name.toLowerCase().includes(iconSearch.trim().toLowerCase())
  );

  const statCards = [
    { label: "Total Industries", value: stats.total },
    { label: "Published", value: stats.published },
    { label: "Draft", value: stats.draft },
  ];

  const livePreviewItem = {
    title: title || "Industry Title",
    description:
      description || "Short description of the industry will appear here.",
    image: previewUrl || "/demo/hf-power/images/industries/automobile.jpg",
    imageAlt: imageAlt || title || "Industry preview",
    icon: iconName,
    fullWidth: layoutType === "full-width",
  };

  return (
    <AdminLayout title="Industries Management">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#171717]">
              Industries Management
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Manage industries, images, icons and content displayed on the
              website.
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
              to="/industries"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8]"
            >
              <ExternalLink className="h-4 w-4" /> Preview Website
            </Link>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#980E16] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#780B12]"
            >
              <Plus className="h-4 w-4" /> Add Industry
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {statCards.map((c) => (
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

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search industry by title..."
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
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
          >
            <option value="order">Display Order</option>
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
          <div className="flex rounded-lg border border-[#E5E7EB] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`cursor-pointer rounded-md p-2 ${
                viewMode === "table"
                  ? "bg-[#980E16] text-white"
                  : "text-[#6B7280]"
              }`}
              title="List View"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`cursor-pointer rounded-md p-2 ${
                viewMode === "grid"
                  ? "bg-[#980E16] text-white"
                  : "text-[#6B7280]"
              }`}
              title="Grid View"
            >
              <Grid2x2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Save Order Bar */}
        {orderDirty && (
          <div className="flex items-center justify-between rounded-xl border border-[#980E16]/30 bg-[#980E16]/5 px-4 py-3">
            <span className="text-sm font-medium text-[#171717]">
              You have unsaved display order changes.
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

        {/* Content */}
        {loading ? (
          <div className="py-12">
            <Loader />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white py-16 text-center">
            <p className="font-semibold text-[#171717]">No industries found.</p>
            <button
              type="button"
              onClick={openAdd}
              className="mt-4 cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white"
            >
              Add Your First Industry
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => {
              const Icon = getIndustryIcon(item.iconName);
              return (
                <div
                  key={item._id}
                  className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-xs"
                >
                  <div className="relative h-44 bg-[#F5F6F8] p-3">
                    <img
                      src={resolveIndustryImageUrl(
                        item.thumbnailUrl || item.imageUrl
                      )}
                      alt={item.imageAlt || item.title}
                      className="h-full w-full object-contain"
                    />
                    <span
                      className={`absolute top-2.5 right-2.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        item.isPublished
                          ? "bg-emerald-600 text-white"
                          : "bg-gray-600 text-white"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5 text-[#980E16]" />
                      <h3 className="truncate font-heading text-sm font-bold text-[#171717]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="line-clamp-2 text-xs text-[#6B7280]">
                      {item.description}
                    </p>
                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs font-medium text-[#6B7280]">
                        #{idx + 1} •{" "}
                        {item.layoutType === "full-width"
                          ? "Full Width"
                          : "Standard"}
                      </span>
                      <div className="flex items-center gap-1">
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
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-[#F5F6F8] text-xs font-semibold text-[#6B7280] uppercase">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Image</th>
                  <th className="px-4 py-3">Icon</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Layout</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {items.map((item, idx) => {
                  const Icon = getIndustryIcon(item.iconName);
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
                        <img
                          src={resolveIndustryImageUrl(
                            item.thumbnailUrl || item.imageUrl
                          )}
                          alt={item.imageAlt || item.title}
                          className="h-12 w-16 rounded-lg border border-[#E5E7EB] bg-white object-contain p-1"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#414854]">
                          <Icon className="h-5 w-5 text-[#980E16]" />
                          {item.iconName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#171717]">
                          {item.title}
                        </p>
                        <p className="line-clamp-1 max-w-xs text-xs text-[#6B7280]">
                          {item.description}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#414854]">
                        {item.layoutType === "full-width"
                          ? "Full Width"
                          : "Standard"}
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

      {/* Add / Edit Modal with Live Preview */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]">
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-heading text-xl font-bold text-[#171717]">
                {editing ? "Edit Industry" : "Add Industry"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#6B7280] hover:bg-[#F5F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Form Side */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Industry Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Automobile Industries"
                    className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm outline-none focus:border-[#980E16]"
                  />
                </div>

                {/* Drag & Drop Image Upload */}
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Industry Image {editing ? "(optional)" : "*"}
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
                      applySelectedFile(e.dataTransfer.files?.[0]);
                    }}
                    className={`mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                      dragActive
                        ? "border-[#980E16] bg-[#980E16]/5"
                        : "border-[#D1D5DB] bg-[#F9FAFB] hover:border-[#980E16]/60"
                    }`}
                  >
                    <input
                      id="industry-file-input"
                      type="file"
                      accept="image/png,image/webp,image/jpeg,image/avif"
                      onChange={(e) => applySelectedFile(e.target.files?.[0])}
                      className="sr-only"
                    />
                    {previewUrl ? (
                      <div className="w-full space-y-2">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="mx-auto h-32 w-full rounded-lg bg-white object-contain p-1"
                        />
                        <div className="flex items-center justify-between text-xs text-[#6B7280]">
                          <span className="truncate font-medium text-[#171717]">
                            {file
                              ? `${file.name} (${(file.size / 1024).toFixed(0)} KB)`
                              : "Current image"}
                          </span>
                          <label
                            htmlFor="industry-file-input"
                            className="cursor-pointer font-semibold text-[#980E16] hover:underline"
                          >
                            Replace
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor="industry-file-input"
                        className="flex cursor-pointer flex-col items-center gap-1.5 py-2"
                      >
                        <Upload className="h-6 w-6 text-[#980E16]" />
                        <span className="text-sm font-semibold text-[#171717]">
                          Drag &amp; drop or browse image
                        </span>
                        <span className="text-xs text-[#6B7280]">
                          PNG, WebP, JPG, AVIF • Max 5 MB
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Icon Picker */}
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Industry Icon *
                  </label>
                  <input
                    type="text"
                    value={iconSearch}
                    onChange={(e) => setIconSearch(e.target.value)}
                    placeholder="Search icons..."
                    className="mt-1 h-9 w-full rounded-lg border border-[#E5E7EB] px-3 text-xs outline-none focus:border-[#980E16]"
                  />
                  <div className="mt-2 grid grid-cols-6 gap-2">
                    {filteredIcons.map((name) => {
                      const Ico = getIndustryIcon(name);
                      const active = iconName === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setIconName(name)}
                          title={name}
                          className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border p-2 text-[10px] transition-colors ${
                            active
                              ? "border-[#980E16] bg-[#980E16]/10 text-[#980E16]"
                              : "border-[#E5E7EB] bg-white text-[#414854] hover:border-[#980E16]/50"
                          }`}
                        >
                          <Ico className="h-4 w-4" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#6B7280]">
                      Short Description *
                    </label>
                    <span className="text-[11px] text-[#6B7280]">
                      {description.length} chars
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe this industry..."
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm outline-none focus:border-[#980E16]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#6B7280]">
                      Layout Type
                    </label>
                    <select
                      value={layoutType}
                      onChange={(e) => setLayoutType(e.target.value)}
                      className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                    >
                      <option value="standard">Standard (Half Width)</option>
                      <option value="full-width">Full Width</option>
                    </select>
                  </div>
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
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Image Alt Text
                  </label>
                  <input
                    type="text"
                    value={imageAlt}
                    onChange={(e) => setImageAlt(e.target.value)}
                    placeholder="e.g. Automotive components for induction hardening"
                    className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm outline-none focus:border-[#980E16]"
                  />
                </div>
              </div>

              {/* Live Preview Side */}
              <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
                <div>
                  <p className="mb-3 text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                    Live Public Preview
                  </p>
                  <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white p-3">
                    <IndustryPanel item={livePreviewItem} index={0} />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setFormOpen(false)}
                    className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F5F6F8]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSubmitForm(false)}
                    className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8] disabled:opacity-60"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSubmitForm(true)}
                    className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : editing
                        ? "Update Industry"
                        : "Save & Publish"}
                  </button>
                </div>
              </div>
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
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#171717]">
                Section Settings
              </h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#6B7280] hover:bg-[#F5F6F8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Eyebrow Text
                </label>
                <input
                  type="text"
                  value={eyebrow}
                  onChange={(e) => setEyebrow(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Main Heading
                </label>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Highlighted Heading (Maroon)
                </label>
                <input
                  type="text"
                  value={highlightedHeading}
                  onChange={(e) => setHighlightedHeading(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-[#171717]">
                <input
                  type="checkbox"
                  checked={isVisible}
                  onChange={(e) => setIsVisible(e.target.checked)}
                />
                Show Industries section on public website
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

      {/* Delete Confirmation Popup Modal */}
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
              Delete Industry?
            </h3>
            <p className="mt-1 text-sm text-[#6B7280]">
              Are you sure you want to delete this industry? This action cannot
              be undone.
            </p>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F5F6F8] p-3">
              <img
                src={resolveIndustryImageUrl(
                  deleteTarget.thumbnailUrl || deleteTarget.imageUrl
                )}
                alt={deleteTarget.imageAlt || deleteTarget.title}
                className="h-14 w-16 rounded-lg bg-white object-contain p-1"
              />
              <p className="truncate text-sm font-semibold text-[#171717]">
                {deleteTarget.title}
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
                {deleting ? "Deleting..." : "Delete Industry"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminIndustries;
