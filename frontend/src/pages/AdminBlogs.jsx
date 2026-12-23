import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FolderPlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import AdminPagination from "../components/admin/AdminPagination";
import Loader from "../components/common/Loader";
import { blogService, resolveBlogImageUrl } from "../services/blogService";

function AdminBlogs() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    featured: 0,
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

  // Categories Modal
  const [catOpen, setCatOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState("");

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, statsRes] = await Promise.all([
        blogService.listAdmin({ search, status, page, limit }),
        blogService.getStats(),
      ]);
      setItems(listRes.items || []);
      if (listRes.pagination) setPagination(listRes.pagination);
      setStats(
        statsRes.stats || { total: 0, published: 0, draft: 0, featured: 0 }
      );
    } catch {
      toast.error("Failed to load blogs.");
    } finally {
      setLoading(false);
    }
  }, [search, status, page, limit]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCategories = async () => {
    try {
      const res = await blogService.listAdminCategories();
      setCategories(res.items || []);
      setCatOpen(true);
    } catch {
      toast.error("Failed to load categories.");
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await blogService.createCategory({ name: newCatName.trim() });
      setNewCatName("");
      const res = await blogService.listAdminCategories();
      setCategories(res.items || []);
      toast.success("Category added.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add category.");
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await blogService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      toast.success("Category deleted.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Cannot delete category.");
    }
  };

  const handleToggleStatus = async (item) => {
    try {
      const next = item.status === "published" ? "draft" : "published";
      const res = await blogService.toggleStatus(item._id, next);
      toast.success(res.message);
      loadAll();
    } catch {
      toast.error("Failed to update status.");
    }
  };

  const handleDuplicate = async (item) => {
    try {
      await blogService.duplicate(item._id);
      toast.success("Blog duplicated.");
      loadAll();
    } catch {
      toast.error("Failed to duplicate blog.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await blogService.remove(deleteTarget._id);
      toast.success("Blog deleted.");
      setDeleteTarget(null);
      loadAll();
    } catch {
      toast.error("Failed to delete blog.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Blog Management">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#172033]">
              Blog Management
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Create, organise and publish website articles.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/blog"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#E8ECF1] bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] hover:bg-[#F9FAFB]"
            >
              <ExternalLink className="h-4 w-4" /> Preview Blog
            </Link>
            <Link
              to="/admin/blogs/create"
              className="inline-flex items-center gap-2 rounded-[10px] bg-[#980E16] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#7D0B12]"
            >
              <Plus className="h-4 w-4" /> Add Blog
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Total Blogs", value: stats.total },
            { label: "Published", value: stats.published },
            { label: "Drafts", value: stats.draft },
            { label: "Featured", value: stats.featured },
          ].map((c) => (
            <div key={c.label} className="admin-card p-5">
              <p className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                {c.label}
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#172033]">
                {c.value}
              </p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="admin-surface flex flex-wrap items-center gap-3 rounded-2xl p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search blog title..."
              className="h-10 w-full rounded-[10px] border border-[#E8ECF1] pr-3 pl-9 text-sm outline-none focus:border-[#980E16]"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-[10px] border border-[#E8ECF1] bg-white px-3 text-sm"
          >
            <option value="">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="py-12">
            <Loader />
          </div>
        ) : items.length === 0 ? (
          <div className="admin-surface rounded-2xl border-dashed py-16 text-center">
            <p className="font-semibold text-[#172033]">No blogs found.</p>
            <Link
              to="/admin/blogs/create"
              className="mt-4 inline-block rounded-[10px] bg-[#980E16] px-4 py-2 text-sm font-semibold text-white"
            >
              Create Your First Article
            </Link>
          </div>
        ) : (
          <div className="admin-surface overflow-x-auto rounded-2xl">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#E8ECF1] bg-[#F9FAFB] text-xs font-semibold text-[#6B7280] uppercase">
                <tr>
                  <th className="px-4 py-3">Thumbnail</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF0F4]">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F8FAFC]">
                    <td className="px-4 py-3">
                      {item.featuredImage?.imageUrl ? (
                        <img
                          src={resolveBlogImageUrl(item.featuredImage.imageUrl)}
                          alt={item.title}
                          className="h-12 w-20 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="h-12 w-20 rounded-lg bg-[#F5F6F8]" />
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#172033]">
                      {item.title}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#980E16]">
                      {item.isFeatured ? "Yes" : "No"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.status === "published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {item.status === "published" ? "Published" : "Draft"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        {item.status === "published" && (
                          <Link
                            to={`/blog/${item.slug}`}
                            target="_blank"
                            className="rounded p-1.5 text-[#414854] hover:bg-[#F5F6F8]"
                            title="View Live"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/admin/blogs/edit/${item._id}`)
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
                          title={
                            item.status === "published"
                              ? "Unpublish"
                              : "Publish"
                          }
                        >
                          {item.status === "published" ? (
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

      {/* Categories Modal */}
      {catOpen && (
        <div
          onClick={() => setCatOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#172033]">
                Blog Categories
              </h3>
              <button
                type="button"
                onClick={() => setCatOpen(false)}
                className="cursor-pointer rounded p-1 text-[#6B7280] hover:bg-[#F6F8FA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddCategory} className="mb-4 flex gap-2">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="New category name"
                className="h-10 flex-1 rounded-lg border border-[#E8ECF1] px-3 text-sm"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#980E16] px-4 text-sm font-semibold text-white"
              >
                Add
              </button>
            </form>
            <ul className="max-h-64 divide-y divide-[#EDF0F4] overflow-y-auto">
              {categories.map((c) => (
                <li
                  key={c._id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-medium text-[#172033]">{c.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c._id)}
                    className="cursor-pointer rounded p-1 text-[#980E16] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div
          onClick={() => !deleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 className="font-heading text-lg font-bold text-[#172033]">
              Delete Article?
            </h3>
            <p className="mt-1 text-sm text-[#6B7280]">
              Are you sure you want to delete &ldquo;{deleteTarget.title}
              &rdquo;? This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="cursor-pointer rounded-lg border border-[#E8ECF1] px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7D0B12]"
              >
                {deleting ? "Deleting..." : "Delete Article"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminBlogs;
