import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import {
  createCatalogService,
  resolveCatalogImageUrl,
} from "../services/catalogService";

const TABS = [
  { id: "basic", label: "Basic Information" },
  { id: "images", label: "Images" },
  { id: "specs", label: "Specifications" },
  { id: "overview", label: "Overview" },
  { id: "faqs", label: "FAQs" },
  { id: "moreImages", label: "More Images" },
  { id: "seo", label: "SEO Settings" },
];

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmpty(isProduct) {
  return {
    name: "",
    slug: "",
    eyebrow: isProduct
      ? "POWER SUPPLY SYSTEMS"
      : "INDUCTION HEATING APPLICATIONS",
    mainTitle: "",
    highlightedTitle: "",
    breadcrumbTitle: "",
    shortDescription: "",
    images: [],
    specificationHeading: isProduct
      ? "Technical Specifications"
      : "Application Details",
    specifications: [],
    enquiryButton: {
      text: "Enquire Now",
      link: "/contact-us",
      subject: "",
      isVisible: true,
    },
    overview: {
      heading: "",
      paragraphs: [""],
      howItWorksHeading: "How It Works",
      howItWorksParagraphs: [""],
      showHowItWorks: true,
      highlightsHeading: "Key Highlights",
      highlights: [""],
    },
    faqs: [],
    moreImages: [],
    seo: {
      metaTitle: "",
      metaDescription: "",
      canonicalUrl: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
    },
    showInNavigation: true,
    showOnHomepage: true,
    homepageOrder: 0,
    homepageTitle: "",
    homepageDescription: "",
    homepageImage: "",
    homepageHighlights: [],
    homepageButtonText: "",
    isFeatured: false,
    displayOrder: 0,
    isPublished: false,
  };
}

function AdminCatalogEditor({ type = "products" }) {
  const isProduct = type === "products";
  const singular = isProduct ? "Product" : "Application";
  const service = createCatalogService(type);
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("basic");
  const [form, setForm] = useState(() => createEmpty(isProduct));
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    const load = async () => {
      try {
        const res = await service.getAdminById(id);
        if (active && res.item) {
          setForm({
            ...createEmpty(isProduct),
            ...res.item,
            enquiryButton: {
              ...createEmpty(isProduct).enquiryButton,
              ...(res.item.enquiryButton || {}),
            },
            overview: {
              ...createEmpty(isProduct).overview,
              ...(res.item.overview || {}),
            },
            seo: {
              ...createEmpty(isProduct).seo,
              ...(res.item.seo || {}),
            },
          });
        }
      } catch {
        toast.error(`Failed to load ${singular.toLowerCase()}.`);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isEdit, type]);

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const handleUpload = async (files, targetKey) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const res = await service.uploadImages(files);
      const uploaded = res.files || [];
      setForm((prev) => {
        const added = uploaded.map((f, idx) => ({
          ...f,
          isMain:
            targetKey === "images" && prev.images.length === 0 && idx === 0,
          displayOrder: (prev[targetKey]?.length || 0) + idx + 1,
          isVisible: true,
        }));
        const next = {
          ...prev,
          [targetKey]: [...(prev[targetKey] || []), ...added],
        };
        // Automatically mirror newly uploaded main Images into More Images
        if (targetKey === "images") {
          const existingUrls = new Set(
            (prev.moreImages || []).map((m) => m.imageUrl)
          );
          const extra = added
            .filter((img) => !existingUrls.has(img.imageUrl))
            .map((img, i) => ({
              ...img,
              isMain: false,
              displayOrder: (prev.moreImages?.length || 0) + i + 1,
            }));
          next.moreImages = [...(prev.moreImages || []), ...extra];
        }
        return next;
      });
      toast.success(
        targetKey === "images"
          ? `${uploaded.length} image(s) added to Images & More Images.`
          : `${uploaded.length} image(s) uploaded.`
      );
    } catch {
      toast.error("Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (publishFlag) => {
    if (!form.name.trim()) {
      toast.error(`${singular} Name is required.`);
      setActiveTab("basic");
      return;
    }

    if (publishFlag) {
      if (!form.slug.trim()) {
        toast.error("URL Slug is required before publishing.");
        setActiveTab("basic");
        return;
      }
      if (!form.shortDescription?.trim()) {
        toast.error("Short Description is required before publishing.");
        setActiveTab("basic");
        return;
      }
      if (!(form.images || []).length) {
        toast.error(
          `Please upload at least 1 image before publishing this ${singular.toLowerCase()}.`
        );
        setActiveTab("images");
        return;
      }
      if (!form.overview?.heading?.trim()) {
        toast.error("Overview Heading is required before publishing.");
        setActiveTab("overview");
        return;
      }
      if (
        !(form.overview?.paragraphs || []).some(
          (p) => typeof p === "string" && p.trim()
        )
      ) {
        toast.error(
          "Please add at least 1 Overview Paragraph before publishing."
        );
        setActiveTab("overview");
        return;
      }
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        slug: slugify(form.slug || form.name),
        showOnHomepage: true,
        isPublished: publishFlag,
      };
      if (isEdit) {
        await service.update(id, payload);
        toast.success(`${singular} updated.`);
      } else {
        await service.create(payload);
        toast.success(`${singular} created.`);
      }
      navigate(`/admin/${type}`);
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to save ${singular.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title={`${isEdit ? "Edit" : "Add"} ${singular}`}>
        <div className="py-16">
          <Loader />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`${isEdit ? "Edit" : "Add"} ${singular}`}>
      {/* Sticky Toolbar */}
      <div className="sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F5F6F8]/95 px-4 py-3 backdrop-blur-xs md:-mx-6 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(`/admin/${type}`)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8]"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            {isEdit ? `Edit ${form.name || singular}` : `Add ${singular}`}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8] disabled:opacity-60"
          >
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="cursor-pointer rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : isEdit
                ? "Update & Publish"
                : "Save & Publish"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-[#E5E7EB]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              activeTab === t.id
                ? "border-[#980E16] text-[#980E16]"
                : "border-transparent text-[#6B7280] hover:text-[#171717]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        {activeTab === "basic" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                {singular} Name <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: v,
                    slug: isEdit ? prev.slug : slugify(v),
                  }));
                }}
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                URL Slug <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setField("slug", slugify(e.target.value))}
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Eyebrow Text
              </label>
              <input
                type="text"
                value={form.eyebrow}
                onChange={(e) => setField("eyebrow", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Breadcrumb Title
              </label>
              <input
                type="text"
                value={form.breadcrumbTitle}
                onChange={(e) => setField("breadcrumbTitle", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Main Heading
              </label>
              <input
                type="text"
                value={form.mainTitle}
                onChange={(e) => setField("mainTitle", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Highlighted Heading (Maroon)
              </label>
              <input
                type="text"
                value={form.highlightedTitle}
                onChange={(e) => setField("highlightedTitle", e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#6B7280]">
                Short Description <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                rows={3}
                value={form.shortDescription}
                onChange={(e) => setField("shortDescription", e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Enquiry Button Text
              </label>
              <input
                type="text"
                value={form.enquiryButton.text}
                onChange={(e) =>
                  setField("enquiryButton", {
                    ...form.enquiryButton,
                    text: e.target.value,
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Display Order
              </label>
              <input
                type="number"
                min="1"
                value={form.displayOrder || ""}
                placeholder="Auto"
                onChange={(e) =>
                  setField("displayOrder", Number(e.target.value) || 0)
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-6 pt-2 md:col-span-2">
              <label className="flex items-center gap-2 text-sm text-[#171717]">
                <input
                  type="checkbox"
                  checked={form.showInNavigation}
                  onChange={(e) =>
                    setField("showInNavigation", e.target.checked)
                  }
                />
                Show in Navigation
              </label>
            </div>
          </div>
        )}

        {activeTab === "homepage" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              <label className="flex items-center gap-2 text-sm text-[#171717]">
                <input
                  type="checkbox"
                  checked={form.showOnHomepage !== false}
                  onChange={(e) => setField("showOnHomepage", e.target.checked)}
                />
                Show on Homepage
              </label>
              <label className="flex items-center gap-2 text-sm text-[#171717]">
                <input
                  type="checkbox"
                  checked={Boolean(form.isFeatured)}
                  onChange={(e) => setField("isFeatured", e.target.checked)}
                />
                Featured on Homepage
              </label>
            </div>
            <p className="text-xs text-[#6B7280]">
              Leave override fields blank to use the standard product or
              application content.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Homepage Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  value={Number(form.homepageOrder) > 0 ? form.homepageOrder : ""}
                  onChange={(e) =>
                    setField("homepageOrder", Number(e.target.value) || 0)
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              {isProduct && (
                <div>
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Homepage Button Text
                  </label>
                  <input
                    type="text"
                    value={form.homepageButtonText || ""}
                    onChange={(e) =>
                      setField("homepageButtonText", e.target.value)
                    }
                    placeholder="Explore Product"
                    className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Homepage Title
                </label>
                <input
                  type="text"
                  value={form.homepageTitle || ""}
                  onChange={(e) => setField("homepageTitle", e.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Homepage Image URL (optional)
                </label>
                <input
                  type="text"
                  value={form.homepageImage || ""}
                  onChange={(e) => setField("homepageImage", e.target.value)}
                  placeholder="Defaults to the main uploaded image"
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Homepage Short Description
                </label>
                <textarea
                  rows={3}
                  value={form.homepageDescription || ""}
                  onChange={(e) =>
                    setField("homepageDescription", e.target.value)
                  }
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
                />
              </div>
              {isProduct && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#6B7280]">
                    Homepage Highlights (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={(form.homepageHighlights || []).join("\n")}
                    onChange={(e) =>
                      setField(
                        "homepageHighlights",
                        e.target.value
                          .split("\n")
                          .map((item) => item.trim())
                          .filter(Boolean)
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {(activeTab === "images" || activeTab === "moreImages") && (
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-6 text-center hover:border-[#980E16]">
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => handleUpload(e.target.files, activeTab)}
                className="sr-only"
              />
              <Upload className="h-6 w-6 text-[#980E16]" />
              <span className="mt-2 text-sm font-semibold text-[#171717]">
                {uploading ? "Uploading..." : "Click to upload image(s)"}
              </span>
              <span className="text-xs text-[#6B7280]">
                PNG, WebP, JPG, AVIF • Max 5 MB each
              </span>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(form[activeTab] || []).map((img, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white"
                >
                  <div className="relative h-36 bg-[#F5F6F8] p-2">
                    <img
                      src={resolveCatalogImageUrl(img.imageUrl)}
                      alt={img.altText || img.title}
                      className="h-full w-full object-contain"
                    />
                    {activeTab === "images" && img.isMain && (
                      <span className="absolute top-2 left-2 rounded-full bg-[#980E16] px-2 py-0.5 text-[10px] font-semibold text-white">
                        Main
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 p-2.5">
                    <input
                      type="text"
                      value={img.title || ""}
                      placeholder="Image title"
                      onChange={(e) => {
                        const next = [...form[activeTab]];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setField(activeTab, next);
                      }}
                      className="h-8 w-full rounded border border-[#E5E7EB] px-2 text-xs"
                    />
                    <div className="flex items-center justify-between">
                      {activeTab === "images" ? (
                        <button
                          type="button"
                          onClick={() => {
                            const next = form.images.map((m, i) => ({
                              ...m,
                              isMain: i === idx,
                            }));
                            setField("images", next);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16]"
                        >
                          <Star className="h-3.5 w-3.5" /> Set Main
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#6B7280]">
                          #{idx + 1}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setField(
                            activeTab,
                            form[activeTab].filter((_, i) => i !== idx)
                          )
                        }
                        className="cursor-pointer rounded p-1 text-[#980E16] hover:bg-[#980E16]/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "specs" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Section Heading
              </label>
              <input
                type="text"
                value={form.specificationHeading}
                onChange={(e) =>
                  setField("specificationHeading", e.target.value)
                }
                className="mt-1 h-10 w-full max-w-md rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            {(form.specifications || []).map((row, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={row.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const next = [...form.specifications];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setField("specifications", next);
                  }}
                  className="h-10 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
                <input
                  type="text"
                  value={row.value}
                  placeholder="Value"
                  onChange={(e) => {
                    const next = [...form.specifications];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setField("specifications", next);
                  }}
                  className="h-10 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setField(
                      "specifications",
                      form.specifications.filter((_, i) => i !== idx)
                    )
                  }
                  className="cursor-pointer rounded-lg p-2 text-[#980E16] hover:bg-[#980E16]/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setField("specifications", [
                  ...form.specifications,
                  {
                    label: "",
                    value: "",
                    displayOrder: form.specifications.length + 1,
                  },
                ])
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16] px-4 py-2 text-sm font-semibold text-[#980E16]"
            >
              <Plus className="h-4 w-4" /> Add Specification
            </button>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Overview Heading <span className="text-[#DC2626]">*</span>
              </label>
              <input
                type="text"
                value={form.overview.heading}
                onChange={(e) =>
                  setField("overview", {
                    ...form.overview,
                    heading: e.target.value,
                  })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#6B7280]">
                Overview Paragraphs <span className="text-[#DC2626]">*</span>
              </label>
              {(form.overview.paragraphs || []).map((p, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={p}
                    onChange={(e) => {
                      const next = [...form.overview.paragraphs];
                      next[idx] = e.target.value;
                      setField("overview", {
                        ...form.overview,
                        paragraphs: next,
                      });
                    }}
                    className="flex-1 rounded-lg border border-[#E5E7EB] p-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setField("overview", {
                        ...form.overview,
                        paragraphs: form.overview.paragraphs.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="cursor-pointer rounded p-2 text-[#980E16] hover:bg-[#980E16]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setField("overview", {
                    ...form.overview,
                    paragraphs: [...(form.overview.paragraphs || []), ""],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Paragraph
              </button>
            </div>

            {/* How It Works Section */}
            <div className="space-y-3 border-t border-[#E5E7EB] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-heading text-sm font-bold text-[#111111]">
                  How It Works
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setField("overview", {
                      ...form.overview,
                      showHowItWorks: form.overview.showHowItWorks === false,
                    })
                  }
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                    form.overview.showHowItWorks !== false
                      ? "bg-[#ECFDF3] text-[#15803D]"
                      : "bg-[#FFFBEB] text-[#B45309]"
                  }`}
                >
                  {form.overview.showHowItWorks !== false ? "Visible" : "Hidden"}
                </button>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={form.overview.howItWorksHeading ?? "How It Works"}
                  onChange={(e) =>
                    setField("overview", {
                      ...form.overview,
                      howItWorksHeading: e.target.value,
                    })
                  }
                  placeholder="How It Works"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold">
                  Description Paragraphs
                </label>
                {(form.overview.howItWorksParagraphs || []).map((p, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <textarea
                      rows={3}
                      value={p}
                      placeholder={`Paragraph ${idx + 1}...`}
                      onChange={(e) => {
                        const next = [
                          ...(form.overview.howItWorksParagraphs || []),
                        ];
                        next[idx] = e.target.value;
                        setField("overview", {
                          ...form.overview,
                          howItWorksParagraphs: next,
                        });
                      }}
                      className="min-h-[140px] flex-1"
                    />
                    <div className="flex shrink-0 flex-col gap-1 pt-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => {
                          const next = [
                            ...(form.overview.howItWorksParagraphs || []),
                          ];
                          [next[idx], next[idx - 1]] = [
                            next[idx - 1],
                            next[idx],
                          ];
                          setField("overview", {
                            ...form.overview,
                            howItWorksParagraphs: next,
                          });
                        }}
                        title="Move up"
                        className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={
                          idx ===
                          (form.overview.howItWorksParagraphs?.length || 0) - 1
                        }
                        onClick={() => {
                          const next = [
                            ...(form.overview.howItWorksParagraphs || []),
                          ];
                          [next[idx], next[idx + 1]] = [
                            next[idx + 1],
                            next[idx],
                          ];
                          setField("overview", {
                            ...form.overview,
                            howItWorksParagraphs: next,
                          });
                        }}
                        title="Move down"
                        className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setField("overview", {
                            ...form.overview,
                            howItWorksParagraphs: (
                              form.overview.howItWorksParagraphs || []
                            ).filter((_, i) => i !== idx),
                          })
                        }
                        title="Delete paragraph"
                        className="flex cursor-pointer items-center justify-center rounded border border-[#FECACA] bg-[#FEF2F2] p-1.5 text-[#980E16]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setField("overview", {
                      ...form.overview,
                      howItWorksParagraphs: [
                        ...(form.overview.howItWorksParagraphs || []),
                        "",
                      ],
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-3.5 py-2 text-xs font-semibold text-[#980E16] hover:bg-[#980E16] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Paragraph
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#E5E7EB] pt-4">
              <label className="block text-xs font-semibold text-[#6B7280]">
                Key Highlights
              </label>
              {(form.overview.highlights || []).map((h, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={h}
                    onChange={(e) => {
                      const next = [...form.overview.highlights];
                      next[idx] = e.target.value;
                      setField("overview", {
                        ...form.overview,
                        highlights: next,
                      });
                    }}
                    className="h-9 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setField("overview", {
                        ...form.overview,
                        highlights: form.overview.highlights.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="cursor-pointer rounded p-1.5 text-[#980E16] hover:bg-[#980E16]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setField("overview", {
                    ...form.overview,
                    highlights: [...(form.overview.highlights || []), ""],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Highlight
              </button>
            </div>
          </div>
        )}

        {activeTab === "faqs" && (
          <div className="space-y-4">
            {(form.faqs || []).map((faq, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-xl border border-[#E5E7EB] p-4"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={faq.question}
                    placeholder="Question"
                    onChange={(e) => {
                      const next = [...form.faqs];
                      next[idx] = { ...next[idx], question: e.target.value };
                      setField("faqs", next);
                    }}
                    className="h-10 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setField(
                        "faqs",
                        form.faqs.filter((_, i) => i !== idx)
                      )
                    }
                    className="cursor-pointer rounded p-2 text-[#980E16] hover:bg-[#980E16]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={faq.answer}
                  placeholder="Answer"
                  onChange={(e) => {
                    const next = [...form.faqs];
                    next[idx] = { ...next[idx], answer: e.target.value };
                    setField("faqs", next);
                  }}
                  className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-sm"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setField("faqs", [
                  ...form.faqs,
                  {
                    question: "",
                    answer: "",
                    displayOrder: form.faqs.length + 1,
                    isVisible: true,
                  },
                ])
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16] px-4 py-2 text-sm font-semibold text-[#980E16]"
            >
              <Plus className="h-4 w-4" /> Add FAQ
            </button>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Meta Title
              </label>
              <input
                type="text"
                value={form.seo.metaTitle}
                onChange={(e) =>
                  setField("seo", { ...form.seo, metaTitle: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Meta Description
              </label>
              <textarea
                rows={3}
                value={form.seo.metaDescription}
                onChange={(e) =>
                  setField("seo", {
                    ...form.seo,
                    metaDescription: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Canonical URL
              </label>
              <input
                type="text"
                value={form.seo.canonicalUrl}
                onChange={(e) =>
                  setField("seo", { ...form.seo, canonicalUrl: e.target.value })
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminCatalogEditor;
