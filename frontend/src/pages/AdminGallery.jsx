import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileImage,
  Grid2x2,
  List,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import {
  galleryService,
  resolveGalleryImageUrl,
} from "../services/galleryService";

function AdminGallery() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    equipment: 0,
    applications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("order");

  // Reorder state
  const [orderDirty, setOrderDirty] = useState(false);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [itemCategory, setItemCategory] = useState("Equipment");
  const [displayOrder, setDisplayOrder] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [saving, setSaving] = useState(false);

  // Bulk upload
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkFiles, setBulkFiles] = useState([]);
  const [bulkCategory, setBulkCategory] = useState("Equipment");
  const [bulkSaving, setBulkSaving] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Drag & drop state
  const [dragActive, setDragActive] = useState(false);

  // Preview lightbox
  const [lightboxItem, setLightboxItem] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, listRes] = await Promise.all([
        galleryService.getStats(),
        galleryService.list({ search, category, status, sort }),
      ]);
      if (statsRes?.stats) setStats(statsRes.stats);
      setItems(listRes?.items || []);
      setOrderDirty(false);
    } catch {
      toast.error("Failed to load gallery images.");
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setAltText("");
    setItemCategory("Equipment");
    setDisplayOrder("");
    setIsPublished(true);
    setFile(null);
    setPreviewUrl("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setTitle(item.title);
    setAltText(item.altText || "");
    setItemCategory(item.category);
    setDisplayOrder(String(item.displayOrder || ""));
    setIsPublished(Boolean(item.isPublished));
    setFile(null);
    setPreviewUrl(resolveGalleryImageUrl(item.imageUrl));
    setFormOpen(true);
  };

  const applySelectedFile = (f) => {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) {
      toast.error("Only JPG, PNG, WebP, or AVIF images are allowed.");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    if (!title) {
      setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
    }
  };

  const handleFileChange = (e) => {
    applySelectedFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    applySelectedFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmitForm = async (publishFlag) => {
    if (!title.trim()) {
      toast.error("Image title is required.");
      return;
    }
    if (!editing && !file) {
      toast.error("Please select an image to upload.");
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("altText", altText.trim() || title.trim());
      fd.append("category", itemCategory);
      fd.append("isPublished", String(publishFlag));
      if (displayOrder) fd.append("displayOrder", displayOrder);
      if (file) fd.append("image", file);

      if (editing) {
        await galleryService.update(editing._id, fd);
        toast.success("Gallery image updated.");
      } else {
        await galleryService.create(fd);
        toast.success("Gallery image uploaded.");
      }
      setFormOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save image.");
    } finally {
      setSaving(false);
    }
  };

  const handleBulkSubmit = async (publishFlag) => {
    if (!bulkFiles.length) {
      toast.error("Select at least one image.");
      return;
    }
    setBulkSaving(true);
    try {
      const fd = new FormData();
      fd.append("category", bulkCategory);
      fd.append("isPublished", String(publishFlag));
      fd.append(
        "titles",
        JSON.stringify(
          bulkFiles.map((f) =>
            f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")
          )
        )
      );
      bulkFiles.forEach((f) => fd.append("images", f));
      const res = await galleryService.bulkUpload(fd);
      toast.success(res.message);
      setBulkFiles([]);
      setBulkOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Bulk upload failed.");
    } finally {
      setBulkSaving(false);
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const res = await galleryService.toggleStatus(item._id, !item.isPublished);
      toast.success(res.message);
      loadAll();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleDelete = (item) => {
    setDeleteTarget(item);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await galleryService.remove(deleteTarget._id);
      toast.success("Image deleted.");
      setDeleteTarget(null);
      loadAll();
    } catch {
      toast.error("Failed to delete image.");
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
      await galleryService.reorder(items.map((i) => i._id));
      toast.success("Display order saved.");
      setOrderDirty(false);
      loadAll();
    } catch {
      toast.error("Failed to save order.");
    }
  };

  const statCards = [
    { label: "Total Images", value: stats.total },
    { label: "Published", value: stats.published },
    { label: "Draft", value: stats.draft },
    { label: "Equipment", value: stats.equipment },
    { label: "Applications", value: stats.applications },
  ];

  return (
    <AdminLayout title="Gallery Management">
      <div className="space-y-6">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#171717]">
              Gallery Management
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Upload, organise and manage website gallery images.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Image</span>
            </button>
            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#414854] bg-white px-4 py-2 text-sm font-semibold text-[#414854] hover:border-[#980E16] hover:text-[#980E16]"
            >
              <Upload className="h-4 w-4" />
              <span>Bulk Upload</span>
            </button>
            <Link
              to="/gallery"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#171717] hover:border-[#980E16]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Preview Gallery</span>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {statCards.map((c) => (
            <div
              key={c.label}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4"
            >
              <p className="text-xs font-semibold text-[#6B7280] uppercase">
                {c.label}
              </p>
              <p className="mt-2 font-heading text-2xl font-bold text-[#171717]">
                {c.value}
              </p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by image title..."
              className="h-10 w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 text-sm focus:border-[#980E16] focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
          >
            <option value="">All Categories</option>
            <option value="Equipment">Equipment</option>
            <option value="Applications">Applications</option>
          </select>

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

          <div className="flex overflow-hidden rounded-lg border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`cursor-pointer p-2.5 ${
                viewMode === "grid"
                  ? "bg-[#980E16] text-white"
                  : "bg-white text-[#414854]"
              }`}
            >
              <Grid2x2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`cursor-pointer p-2.5 ${
                viewMode === "list"
                  ? "bg-[#980E16] text-white"
                  : "bg-white text-[#414854]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Save Order Bar */}
        {orderDirty && (
          <div className="flex items-center justify-between rounded-xl border border-[#980E16]/30 bg-[#FEF2F2] px-4 py-3 text-sm">
            <span className="font-medium text-[#980E16]">
              Display order changed. Save to update the public gallery.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={loadAll}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold"
              >
                Cancel Changes
              </button>
              <button
                type="button"
                onClick={handleSaveOrder}
                className="cursor-pointer rounded-lg bg-[#980E16] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#780B12]"
              >
                Save Order
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <Loader />
        ) : !items.length ? (
          <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-white py-16 text-center">
            <FileImage className="mx-auto h-10 w-10 text-[#9CA3AF]" />
            <p className="mt-3 font-heading text-base font-semibold text-[#171717]">
              No gallery images yet
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              Click &quot;Add Image&quot; or &quot;Bulk Upload&quot; to get started.
            </p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item, idx) => (
              <div
                key={item._id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
              >
                <div className="relative aspect-[4/3] bg-[#F5F6F8]">
                  <img
                    src={resolveGalleryImageUrl(item.thumbnailUrl || item.imageUrl)}
                    alt={item.altText || item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-2 left-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">
                    #{idx + 1}
                  </span>
                  <span
                    className={`absolute top-2 right-2 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.isPublished
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-500 text-white"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <p className="truncate font-heading text-sm font-bold text-[#171717]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      {item.category}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#E5E7EB] pt-2.5">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        title="Move Up"
                        className="cursor-pointer rounded p-1 text-[#414854] hover:bg-[#F5F6F8] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        title="Move Down"
                        className="cursor-pointer rounded p-1 text-[#414854] hover:bg-[#F5F6F8] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        title="Preview"
                        className="cursor-pointer rounded p-1 text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        title="Edit"
                        className="cursor-pointer rounded p-1 text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        title={item.isPublished ? "Move to Draft" : "Publish"}
                        className="cursor-pointer rounded p-1 text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                      >
                        {item.isPublished ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        title="Delete"
                        className="cursor-pointer rounded p-1 text-[#414854] hover:bg-[#FEF2F2] hover:text-[#980E16]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] text-xs font-semibold text-[#6B7280] uppercase">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">Image</th>
                  <th className="p-3">Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {items.map((item, idx) => (
                  <tr key={item._id}>
                    <td className="p-3 font-medium">{idx + 1}</td>
                    <td className="p-3">
                      <img
                        src={resolveGalleryImageUrl(item.thumbnailUrl || item.imageUrl)}
                        alt={item.title}
                        className="h-12 w-16 rounded object-cover"
                      />
                    </td>
                    <td className="p-3 font-semibold text-[#171717]">
                      {item.title}
                    </td>
                    <td className="p-3 text-[#414854]">{item.category}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.isPublished
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="cursor-pointer rounded p-1.5 hover:bg-[#F5F6F8] hover:text-[#980E16]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="cursor-pointer rounded p-1.5 hover:bg-[#FEF2F2] hover:text-[#980E16]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#171717]">
                {editing ? "Edit Gallery Image" : "Add Gallery Image"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer p-1 text-[#6B7280] hover:text-[#171717]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Image File {editing ? "(optional)" : "*"}
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragActive(false);
                  }}
                  onDrop={handleDrop}
                  className={`relative mt-1 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                    dragActive
                      ? "border-[#980E16] bg-[#980E16]/5"
                      : "border-[#D1D5DB] bg-[#F9FAFB] hover:border-[#980E16]/60"
                  }`}
                >
                  <input
                    id="gallery-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  {previewUrl ? (
                    <div className="w-full space-y-2">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="mx-auto h-40 w-full rounded-lg border border-[#E5E7EB] bg-white object-contain"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
                        <span className="truncate font-medium text-[#171717]">
                          {file
                            ? `${file.name} (${(file.size / 1024).toFixed(0)} KB)`
                            : "Current image"}
                        </span>
                        <div className="flex items-center gap-2">
                          <label
                            htmlFor="gallery-file-input"
                            className="cursor-pointer font-semibold text-[#980E16] hover:underline"
                          >
                            Replace
                          </label>
                          {file && (
                            <button
                              type="button"
                              onClick={() => {
                                setFile(null);
                                setPreviewUrl(
                                  editing
                                    ? resolveGalleryImageUrl(editing.imageUrl)
                                    : ""
                                );
                              }}
                              className="cursor-pointer font-semibold text-[#6B7280] hover:text-[#171717]"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="gallery-file-input"
                      className="flex cursor-pointer flex-col items-center gap-2 py-2"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#980E16] shadow-sm ring-1 ring-[#E5E7EB]">
                        <Upload className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold text-[#171717]">
                        Drag &amp; drop an image here
                      </span>
                      <span className="text-xs text-[#6B7280]">
                        or{" "}
                        <span className="font-semibold text-[#980E16] underline">
                          browse files
                        </span>{" "}
                        (JPG, PNG, WebP, AVIF • Max 5 MB)
                      </span>
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Image Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Category *
                  </label>
                  <select
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                  >
                    <option value="Equipment">Equipment</option>
                    <option value="Applications">Applications</option>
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
                  Alternative Text
                </label>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSubmitForm(false)}
                  className="cursor-pointer rounded-lg border border-[#414854] px-4 py-2 text-sm font-semibold text-[#414854] disabled:opacity-60"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSubmitForm(editing ? isPublished : true)}
                  className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
                >
                  {editing ? "Update Image" : "Save & Publish"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {bulkOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#171717]">
                Bulk Image Upload
              </h3>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="cursor-pointer p-1 text-[#6B7280]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <select
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
              >
                <option value="Equipment">Equipment</option>
                <option value="Applications">Applications</option>
              </select>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => setBulkFiles(Array.from(e.target.files || []))}
                className="w-full rounded-lg border border-[#E5E7EB] p-2 text-sm"
              />
              {bulkFiles.length > 0 && (
                <p className="text-xs text-[#6B7280]">
                  {bulkFiles.length} image(s) selected.
                </p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBulkOpen(false)}
                  className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkSaving}
                  onClick={() => handleBulkSubmit(false)}
                  className="cursor-pointer rounded-lg border border-[#414854] px-4 py-2 text-sm font-semibold"
                >
                  Save All as Draft
                </button>
                <button
                  type="button"
                  disabled={bulkSaving}
                  onClick={() => handleBulkSubmit(true)}
                  className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12]"
                >
                  Upload &amp; Publish All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Individual Lightbox Preview */}
      {lightboxItem && (
        <div
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxItem(null)}
            className="absolute top-4 right-4 cursor-pointer rounded-full bg-white/15 p-2 text-white hover:bg-[#980E16]"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={resolveGalleryImageUrl(lightboxItem.imageUrl)}
            alt={lightboxItem.altText || lightboxItem.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80vh] max-w-[90vw] object-contain"
          />
          <p className="mt-3 text-sm font-semibold text-white">
            {lightboxItem.title} ({lightboxItem.category})
          </p>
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
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-[#171717]">
                  Delete Gallery Image?
                </h3>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Are you sure you want to delete this image? This action cannot
                  be undone.
                </p>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-lg p-1 text-[#6B7280] hover:bg-[#F5F6F8] hover:text-[#171717] disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-[#F5F6F8] p-3">
              <img
                src={resolveGalleryImageUrl(
                  deleteTarget.thumbnailUrl || deleteTarget.imageUrl
                )}
                alt={deleteTarget.altText || deleteTarget.title}
                className="h-14 w-14 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#171717]">
                  {deleteTarget.title}
                </p>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {deleteTarget.category}
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#374151] hover:bg-[#F5F6F8] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Image"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminGallery;
