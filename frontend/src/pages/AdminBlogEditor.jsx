import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload } from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import BlogRichTextEditor from "../components/blog/BlogRichTextEditor";
import { blogService, resolveBlogImageUrl } from "../services/blogService";

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function AdminBlogEditor() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    shortDescription: "",
    category: "",
    tagsText: "",
    authorName: "HF Power Technologies",
    content: "",
    featuredImage: {
      imageUrl: "",
      thumbnailUrl: "",
      storageKey: "",
      altText: "",
      caption: "",
    },
    isFeatured: false,
    isTopPost: false,
    seo: { metaTitle: "", metaDescription: "" },
    status: "draft",
  });

  useEffect(() => {
    blogService
      .listAdminCategories()
      .then((res) => setCategories(res.items || []))
      .catch(() => {});

    if (!isEdit) return;
    blogService
      .getAdminById(id)
      .then((res) => {
        const b = res.item;
        if (!b) return;
        setForm({
          title: b.title || "",
          slug: b.slug || "",
          shortDescription: b.shortDescription || "",
          category: b.category?._id || b.category || "",
          tagsText: (b.tags || []).join(", "),
          authorName: b.author?.name || "HF Power Technologies",
          content: b.content || "",
          featuredImage: b.featuredImage || { imageUrl: "" },
          isFeatured: Boolean(b.isFeatured),
          isTopPost: Boolean(b.isTopPost),
          seo: b.seo || { metaTitle: "", metaDescription: "" },
          status: b.status || "draft",
        });
      })
      .catch(() => toast.error("Failed to load blog."))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleUploadFeatured = async (file) => {
    if (!file) return;
    try {
      const res = await blogService.uploadImage(file);
      setForm((p) => ({
        ...p,
        featuredImage: {
          ...p.featuredImage,
          imageUrl: res.imageUrl,
          thumbnailUrl: res.thumbnailUrl,
          storageKey: res.storageKey,
        },
      }));
      toast.success("Featured image uploaded.");
    } catch {
      toast.error("Failed to upload image.");
    }
  };

  const handleSave = async (status) => {
    if (!form.title.trim()) {
      toast.error("Blog title is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: slugify(form.slug || form.title),
        shortDescription: form.shortDescription.trim(),
        category: form.category || null,
        tags: form.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        author: { name: form.authorName.trim() || "HF Power Technologies" },
        content: form.content,
        contentBlocks: [],
        featuredImage: form.featuredImage,
        isFeatured: form.isFeatured,
        isTopPost: form.isTopPost,
        seo: form.seo,
        status,
      };
      if (isEdit) {
        await blogService.update(id, payload);
        toast.success(
          status === "published" ? "Blog updated & published!" : "Draft saved."
        );
      } else {
        await blogService.create(payload);
        toast.success(
          status === "published" ? "Blog published!" : "Draft saved."
        );
      }
      navigate("/admin/blogs");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save blog.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title={isEdit ? "Edit Blog" : "Create Blog"}>
        <div className="py-16">
          <Loader />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={isEdit ? "Edit Blog" : "Create Blog"}>
      {/* Sticky Top Action Bar */}
      <div className="admin-surface sticky top-0 z-20 mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/blogs")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8ECF1] px-3 py-2 text-sm font-semibold text-[#172033] hover:bg-[#F6F8FA]"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h2 className="font-heading text-lg font-bold text-[#172033]">
            {isEdit ? "Edit Article" : "New Article"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("draft")}
            className="cursor-pointer rounded-lg border border-[#E8ECF1] bg-white px-4 py-2 text-sm font-semibold text-[#172033] hover:bg-[#F6F8FA]"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave("published")}
            className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#7D0B12]"
          >
            {saving
              ? "Saving..."
              : isEdit
                ? "Update Article"
                : "Publish Article"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[72fr_28fr]">
        {/* Left: Basic Info + Single Continuous WYSIWYG Editor */}
        <div className="space-y-5">
          <div className="admin-surface space-y-4 rounded-2xl p-6">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Blog Title (H1) <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    title: e.target.value,
                    slug: isEdit ? p.slug : slugify(e.target.value),
                  }))
                }
                placeholder="Understanding Induction Heating Technology"
                className="mt-1 h-11 w-full rounded-lg border border-[#E8ECF1] px-3.5 text-base font-semibold outline-none focus:border-[#980E16]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  URL Slug *
                </label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, slug: slugify(e.target.value) }))
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#E8ECF1] px-3 font-mono text-sm outline-none focus:border-[#980E16]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Short Description *
              </label>
              <textarea
                rows={2}
                value={form.shortDescription}
                onChange={(e) =>
                  setForm((p) => ({ ...p, shortDescription: e.target.value }))
                }
                className="mt-1 w-full rounded-lg border border-[#E8ECF1] p-3 text-sm outline-none focus:border-[#980E16]"
              />
            </div>
          </div>

          {/* TipTap Rich Text Editor */}
          <BlogRichTextEditor
            value={form.content}
            onChange={(html) => setForm((p) => ({ ...p, content: html }))}
          />
        </div>

        {/* Right: Settings & Images */}
        <div className="space-y-5">
          <div className="admin-surface space-y-3 rounded-2xl p-5">
            <h3 className="font-heading text-sm font-bold text-[#172033]">
              Featured Image
            </h3>
            {form.featuredImage?.imageUrl && (
              <img
                src={resolveBlogImageUrl(form.featuredImage.imageUrl)}
                alt="Featured preview"
                className="aspect-[16/10] w-full rounded-lg object-cover"
              />
            )}
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D1D5DB] bg-[#F9FAFB] py-3 text-xs font-semibold text-[#980E16] hover:border-[#980E16]">
              <Upload className="h-4 w-4" /> Upload Featured Image
              <input
                type="file"
                accept="image/png,image/webp,image/jpeg,image/avif"
                className="sr-only"
                onChange={(e) => handleUploadFeatured(e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="admin-surface space-y-3 rounded-2xl p-5">
            <h3 className="font-heading text-sm font-bold text-[#172033]">
              Publishing Settings
            </h3>
            <input
              type="text"
              value={form.authorName}
              placeholder="Author Name"
              onChange={(e) =>
                setForm((p) => ({ ...p, authorName: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-[#E8ECF1] px-3 text-sm"
            />
            <input
              type="text"
              value={form.tagsText}
              placeholder="Tags (comma separated)"
              onChange={(e) =>
                setForm((p) => ({ ...p, tagsText: e.target.value }))
              }
              className="h-10 w-full rounded-lg border border-[#E8ECF1] px-3 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-[#172033]">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                }
              />
              Featured in Hero Slider
            </label>
            <label className="flex items-center gap-2 text-sm text-[#172033]">
              <input
                type="checkbox"
                checked={form.isTopPost}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isTopPost: e.target.checked }))
                }
              />
              Show in Top Posts
            </label>
          </div>

          <div className="admin-surface space-y-3 rounded-2xl p-5">
            <h3 className="font-heading text-sm font-bold text-[#172033]">
              SEO Settings
            </h3>
            <input
              type="text"
              value={form.seo.metaTitle}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  seo: { ...p.seo, metaTitle: e.target.value },
                }))
              }
              placeholder="Meta Title"
              className="h-10 w-full rounded-lg border border-[#E8ECF1] px-3 text-sm"
            />
            <textarea
              rows={3}
              value={form.seo.metaDescription}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  seo: { ...p.seo, metaDescription: e.target.value },
                }))
              }
              placeholder="Meta Description"
              className="w-full rounded-lg border border-[#E8ECF1] p-2.5 text-sm"
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminBlogEditor;
