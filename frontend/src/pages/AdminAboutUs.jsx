import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Plus, RotateCcw, Save, Send, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import { aboutService } from "../services/aboutService";
import AboutCompany from "../components/home/AboutCompany";
import {
  productService,
  resolveCatalogImageUrl,
} from "../services/catalogService";
import {
  getIndustryIcon,
  INDUSTRY_ICON_NAMES,
} from "../components/industries/industryIcons";

const TABS = [
  { id: "homepageAbout", label: "Homepage About" },
  { id: "whoWeAre", label: "Who We Are" },
  { id: "statistics", label: "Statistics" },
  { id: "howWeWork", label: "How We Work" },
  { id: "purpose", label: "Vision & Mission" },
  { id: "quality", label: "Quality" },
  { id: "faqSection", label: "FAQs" },
  { id: "seo", label: "SEO Settings" },
];

function AdminAboutUs() {
  const [activeTab, setActiveTab] = useState("homepageAbout");
  const [draft, setDraft] = useState(null);
  const [meta, setMeta] = useState({ updatedAt: null, lastPublishedAt: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [openIconIdx, setOpenIconIdx] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await aboutService.getAdmin();
        if (active && res.about) {
          setDraft(res.about.draft || res.about.published || {});
          setMeta({
            updatedAt: res.about.updatedAt,
            lastPublishedAt: res.about.lastPublishedAt,
          });
        }
      } catch {
        toast.error("Failed to load About Us content.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const updateSection = (section, patch) => {
    setDraft((prev) => ({
      ...prev,
      [section]: { ...(prev?.[section] || {}), ...patch },
    }));
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const res = await aboutService.saveDraft(draft);
      setMeta({
        updatedAt: res.about?.updatedAt,
        lastPublishedAt: res.about?.lastPublishedAt,
      });
      toast.success("Draft saved.");
    } catch {
      toast.error("Failed to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    try {
      const res = await aboutService.publish(draft);
      setMeta({
        updatedAt: res.about?.updatedAt,
        lastPublishedAt: res.about?.lastPublishedAt,
      });
      toast.success("About Us page published!");
    } catch {
      toast.error("Failed to publish changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = async () => {
    setSaving(true);
    try {
      const res = await aboutService.discard();
      setDraft(res.about?.draft || {});
      toast.success("Draft discarded.");
    } catch {
      toast.error("Failed to discard draft.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !draft) {
    return (
      <AdminLayout title="About Us Management">
        <div className="py-16">
          <Loader />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="About Us Management">
      {/* Sticky Toolbar */}
      <div className="sticky top-0 z-20 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F5F6F8]/95 px-4 py-3 backdrop-blur-xs md:-mx-6 md:px-6">
        <div>
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            About Us Management
          </h2>
          {meta.lastPublishedAt && (
            <p className="text-xs text-[#6B7280]">
              Last published: {new Date(meta.lastPublishedAt).toLocaleString()}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/about-us"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8]"
          >
            <ExternalLink className="h-4 w-4" /> Preview
          </Link>
          <button
            type="button"
            disabled={saving}
            onClick={handleDiscard}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#414854] hover:bg-[#F5F6F8] disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" /> Discard
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveDraft}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm font-semibold text-[#171717] hover:bg-[#F5F6F8] disabled:opacity-60"
          >
            <Save className="h-4 w-4" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
          >
            <Send className="h-4 w-4" /> Publish Changes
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

      {/* Panel Content */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-6">
        {activeTab === "homepageAbout" && (() => {
          const hp = draft.homepageAbout || {
            eyebrow: "ABOUT HF POWER",
            heading: "HF Power Technologies",
            paragraphs: [],
            buttonText: "Discover Our Company",
            buttonLink: "/about-us",
            isActive: true,
            featuredStatisticId: "",
            selectedStatisticIds: [],
          };
          const updateHp = (patch) =>
            setDraft({ ...draft, homepageAbout: { ...hp, ...patch } });
          const paras = Array.isArray(hp.paragraphs) ? hp.paragraphs : [];
          const allStats = (draft.statistics || []).map((s, i) => ({
            ...s,
            id: s.id || `stat-${i + 1}`,
          }));
          const activeStats = allStats.filter((s) => s.isVisible !== false);
          const selectedIds = Array.isArray(hp.selectedStatisticIds)
            ? hp.selectedStatisticIds.map(String)
            : [];
          const featuredId = String(hp.featuredStatisticId || "");

          const toggleSelectStat = (id) => {
            const strId = String(id);
            if (selectedIds.includes(strId)) {
              const next = selectedIds.filter((x) => x !== strId);
              updateHp({
                selectedStatisticIds: next,
                featuredStatisticId:
                  featuredId === strId ? next[0] || "" : featuredId,
              });
            } else {
              if (selectedIds.length >= 4) {
                toast.error("Maximum 4 statistics can be shown on the homepage.");
                return;
              }
              const next = [...selectedIds, strId];
              updateHp({
                selectedStatisticIds: next,
                featuredStatisticId: featuredId || strId,
              });
            }
          };

          const moveSelectedStat = (idx, dir) => {
            const target = idx + dir;
            if (target < 0 || target >= selectedIds.length) return;
            const next = [...selectedIds];
            [next[idx], next[target]] = [next[target], next[idx]];
            updateHp({ selectedStatisticIds: next });
          };

          return (
            <div className="space-y-6">
              {/* 01. Section Content */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-heading text-base font-bold text-[#111111]">
                    01. Section Content
                  </h3>
                  <button
                    type="button"
                    onClick={() => updateHp({ isActive: hp.isActive === false })}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      hp.isActive !== false
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : "bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {hp.isActive !== false ? "Section Visible" : "Section Hidden"}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={hp.eyebrow || ""}
                      onChange={(e) => updateHp({ eyebrow: e.target.value })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Main Heading
                    </label>
                    <input
                      type="text"
                      value={hp.heading || ""}
                      onChange={(e) => updateHp({ heading: e.target.value })}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold">
                    Description Paragraphs
                  </label>
                  {paras.map((p, idx) => (
                    <div key={idx} className="space-y-1">
                      <textarea
                        rows={3}
                        value={p}
                        onChange={(e) => {
                          const next = [...paras];
                          next[idx] = e.target.value;
                          updateHp({ paragraphs: next });
                        }}
                        className="w-full"
                      />
                      <div className="flex items-center justify-between text-xs text-[#525252]">
                        <span>{p.length} characters</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const next = [...paras];
                              [next[idx], next[idx - 1]] = [next[idx - 1], next[idx]];
                              updateHp({ paragraphs: next });
                            }}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-0.5 disabled:opacity-40"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === paras.length - 1}
                            onClick={() => {
                              const next = [...paras];
                              [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                              updateHp({ paragraphs: next });
                            }}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-0.5 disabled:opacity-40"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateHp({
                                paragraphs: paras.filter((_, i) => i !== idx),
                              })
                            }
                            className="cursor-pointer text-[#980E16]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => updateHp({ paragraphs: [...paras, ""] })}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-3 py-1.5 text-xs font-semibold text-[#980E16]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Paragraph
                  </button>
                </div>
              </div>

              {/* 02. Button Settings */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <h3 className="font-heading text-base font-bold text-[#111111]">
                  02. Button Settings
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={hp.buttonText || ""}
                      onChange={(e) => updateHp({ buttonText: e.target.value })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      CTA Button Link
                    </label>
                    <input
                      type="text"
                      value={hp.buttonLink || ""}
                      placeholder="/about-us"
                      onChange={(e) => updateHp({ buttonLink: e.target.value })}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* 03. Homepage Statistics */}
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-heading text-base font-bold text-[#111111]">
                      03. Homepage Statistics
                    </h3>
                    <p className="text-xs text-[#525252]">
                      Select up to 4 active statistics from the Statistics tab. Choose 1 as Featured.
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedIds.length === 4
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : "bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {selectedIds.length} of 4 statistics selected
                  </span>
                </div>

                {activeStats.length === 0 ? (
                  <p className="text-xs text-[#525252]">
                    No active statistics found. Add counters in the Statistics tab first.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activeStats.map((stat) => {
                      const isSel = selectedIds.includes(String(stat.id));
                      const selIdx = selectedIds.indexOf(String(stat.id));
                      const isFeat = featuredId === String(stat.id);
                      return (
                        <div
                          key={stat.id}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 ${
                            isSel
                              ? "border-[#980E16]/30 bg-[#FFFBFB]"
                              : "border-[#E5E7EB] bg-[#F9FAFB]"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={isSel}
                              onChange={() => toggleSelectStat(stat.id)}
                              className="h-4 w-4 cursor-pointer accent-[#980E16]"
                            />
                            <span className="font-heading text-lg font-bold text-[#980E16]">
                              {stat.prefix || ""}
                              {String(stat.value ?? 0).padStart(
                                Number(stat.minimumDigits) || 0,
                                "0"
                              )}
                              {stat.suffix || ""}
                            </span>
                            <span className="text-sm font-medium text-[#111111]">
                              {stat.label}
                            </span>
                            {isFeat && (
                              <span className="rounded-full bg-[#980E16] px-2 py-0.5 text-[10px] font-semibold text-white">
                                Featured
                              </span>
                            )}
                          </div>
                          {isSel && (
                            <div className="flex items-center gap-2">
                              {!isFeat && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateHp({ featuredStatisticId: String(stat.id) })
                                  }
                                  className="cursor-pointer rounded border border-[#980E16]/40 px-2.5 py-1 text-xs font-semibold text-[#980E16] hover:bg-[#FFF3F4]"
                                >
                                  Set Featured
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={selIdx === 0}
                                onClick={() => moveSelectedStat(selIdx, -1)}
                                className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={selIdx === selectedIds.length - 1}
                                onClick={() => moveSelectedStat(selIdx, 1)}
                                className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                              >
                                ↓
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Live Preview */}
              <div className="space-y-2">
                <h3 className="font-heading text-sm font-bold text-[#111111] uppercase tracking-wider">
                  Live Preview (Homepage About Section)
                </h3>
                <div className="overflow-hidden rounded-xl border border-[#E5E7EB]">
                  <AboutCompany previewData={draft} />
                </div>
              </div>
            </div>
          );
        })()}

        {activeTab === "whoWeAre" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Eyebrow
                </label>
                <input
                  type="text"
                  value={draft.whoWeAre?.eyebrow || ""}
                  onChange={(e) =>
                    updateSection("whoWeAre", { eyebrow: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Heading
                </label>
                <input
                  type="text"
                  value={draft.whoWeAre?.heading || ""}
                  onChange={(e) =>
                    updateSection("whoWeAre", { heading: e.target.value })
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
                  value={draft.whoWeAre?.highlightedHeading || ""}
                  onChange={(e) =>
                    updateSection("whoWeAre", {
                      highlightedHeading: e.target.value,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#6B7280]">
                Paragraphs
              </label>
              {(draft.whoWeAre?.paragraphs || []).map((p, idx) => (
                <div key={idx} className="flex gap-2">
                  <textarea
                    rows={2}
                    value={p}
                    onChange={(e) => {
                      const next = [...(draft.whoWeAre?.paragraphs || [])];
                      next[idx] = e.target.value;
                      updateSection("whoWeAre", { paragraphs: next });
                    }}
                    className="flex-1 rounded-lg border border-[#E5E7EB] p-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSection("whoWeAre", {
                        paragraphs: draft.whoWeAre.paragraphs.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="cursor-pointer rounded p-2 text-[#980E16]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  updateSection("whoWeAre", {
                    paragraphs: [...(draft.whoWeAre?.paragraphs || []), ""],
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Paragraph
              </button>
            </div>

            {/* 3 Capsule Images */}
            <div className="border-t border-[#E5E7EB] pt-5">
              <label className="mb-3 block text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                Right-Side Capsule Images (01 – 03)
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[0, 1, 2].map((slotIdx) => {
                  const fallbackSrc = `/demo/hf-power/images/about/about-${slotIdx + 1}.jpg`;
                  const current = draft.whoWeAre?.images?.[slotIdx] || {};
                  const displaySrc =
                    resolveCatalogImageUrl(current.imageUrl) || fallbackSrc;

                  return (
                    <div
                      key={slotIdx}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#171717]">
                          Image 0{slotIdx + 1}
                        </span>
                        <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16] hover:underline">
                          <Upload className="h-3.5 w-3.5" /> Replace
                          <input
                            type="file"
                            accept="image/png,image/webp,image/jpeg,image/avif"
                            className="sr-only"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              try {
                                const res = await productService.uploadImages([f]);
                                const uploaded = res.files?.[0];
                                if (!uploaded) return;
                                const nextImages = [
                                  ...(draft.whoWeAre?.images || []),
                                ];
                                while (nextImages.length < 3) {
                                  nextImages.push({
                                    imageUrl: `/demo/hf-power/images/about/about-${nextImages.length + 1}.jpg`,
                                    altText: "",
                                    displayOrder: nextImages.length + 1,
                                  });
                                }
                                nextImages[slotIdx] = {
                                  ...nextImages[slotIdx],
                                  imageUrl: uploaded.imageUrl,
                                  storageKey: uploaded.storageKey || "",
                                  displayOrder: slotIdx + 1,
                                };
                                updateSection("whoWeAre", {
                                  images: nextImages,
                                });
                                toast.success(
                                  `Image 0${slotIdx + 1} uploaded! Click Publish Changes to go live.`
                                );
                              } catch {
                                toast.error("Failed to upload image.");
                              }
                            }}
                          />
                        </label>
                      </div>
                      <div className="mx-auto aspect-[9/16] max-h-48 overflow-hidden rounded-full bg-[#414854]">
                        <img
                          src={displaySrc}
                          alt={current.altText || `About image ${slotIdx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <input
                        type="text"
                        value={current.altText || ""}
                        placeholder="Alt text"
                        onChange={(e) => {
                          const nextImages = [
                            ...(draft.whoWeAre?.images || []),
                          ];
                          while (nextImages.length < 3) {
                            nextImages.push({
                              imageUrl: `/demo/hf-power/images/about/about-${nextImages.length + 1}.jpg`,
                              altText: "",
                              displayOrder: nextImages.length + 1,
                            });
                          }
                          nextImages[slotIdx] = {
                            ...nextImages[slotIdx],
                            altText: e.target.value,
                          };
                          updateSection("whoWeAre", { images: nextImages });
                        }}
                        className="mt-2 h-8 w-full rounded border border-[#E5E7EB] bg-white px-2 text-xs"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "statistics" && (
          <div className="space-y-4">
            {(!draft.statistics || draft.statistics.length === 0) ? (
              <p className="rounded-xl border border-dashed border-[#E5E7EB] bg-[#F9FAFB] px-4 py-6 text-center text-sm text-[#6B7280]">
                No statistics counters configured. Click <strong>Add Counter</strong> below to create one.
              </p>
            ) : (
              <div className="space-y-3">
                {draft.statistics.map((stat, idx) => {
                  const isActive = stat.isVisible !== false;
                  const move = (dir) => {
                    const target = idx + dir;
                    if (target < 0 || target >= draft.statistics.length) return;
                    const next = [...draft.statistics];
                    [next[idx], next[target]] = [next[target], next[idx]];
                    setDraft({
                      ...draft,
                      statistics: next.map((s, i) => ({
                        ...s,
                        displayOrder: i + 1,
                      })),
                    });
                  };
                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-4 transition-colors ${
                        isActive
                          ? "border-[#E5E7EB] bg-white"
                          : "border-[#E5E7EB] bg-[#F9FAFB] opacity-75"
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-[#111111]">
                            Prefix
                          </label>
                          <input
                            type="text"
                            value={stat.prefix || ""}
                            placeholder="e.g. >"
                            onChange={(e) => {
                              const next = [...draft.statistics];
                              next[idx] = { ...next[idx], prefix: e.target.value };
                              setDraft({ ...draft, statistics: next });
                            }}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-[#111111]">
                            Number <span className="text-[#DC2626]">*</span>
                          </label>
                          <input
                            type="number"
                            value={stat.value ?? 0}
                            placeholder="Value"
                            onChange={(e) => {
                              const next = [...draft.statistics];
                              next[idx] = {
                                ...next[idx],
                                value: Number(e.target.value),
                              };
                              setDraft({ ...draft, statistics: next });
                            }}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold text-[#111111]">
                            Suffix
                          </label>
                          <input
                            type="text"
                            value={stat.suffix || ""}
                            placeholder="e.g. +"
                            onChange={(e) => {
                              const next = [...draft.statistics];
                              next[idx] = { ...next[idx], suffix: e.target.value };
                              setDraft({ ...draft, statistics: next });
                            }}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                          />
                        </div>
                        <div className="sm:col-span-6">
                          <label className="mb-1 block text-xs font-semibold text-[#111111]">
                            Label <span className="text-[#DC2626]">*</span>
                          </label>
                          <input
                            type="text"
                            value={stat.label || ""}
                            placeholder="e.g. Years of Experience"
                            onChange={(e) => {
                              const next = [...draft.statistics];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setDraft({ ...draft, statistics: next });
                            }}
                            className="h-10 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm"
                          />
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF0F4] pt-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#6B7280]">
                            Order #{idx + 1}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => move(-1)}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs font-semibold text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            ↑ Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === draft.statistics.length - 1}
                            onClick={() => move(1)}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs font-semibold text-[#171717] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            ↓ Down
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...draft.statistics];
                              next[idx] = {
                                ...next[idx],
                                isVisible: !isActive,
                              };
                              setDraft({ ...draft, statistics: next });
                            }}
                            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                              isActive
                                ? "bg-[#ECFDF3] text-[#15803D]"
                                : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                statistics: draft.statistics
                                  .filter((_, i) => i !== idx)
                                  .map((s, i) => ({
                                    ...s,
                                    displayOrder: i + 1,
                                  })),
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-xs font-semibold text-[#980E16]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  statistics: [
                    ...(draft.statistics || []),
                    {
                      value: 0,
                      prefix: "",
                      suffix: "+",
                      label: "New Metric",
                      displayOrder: (draft.statistics?.length || 0) + 1,
                      isVisible: true,
                    },
                  ],
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-4 py-2 text-xs font-semibold text-[#980E16] hover:bg-[#980E16] hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Counter
            </button>
          </div>
        )}

        {activeTab === "howWeWork" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <input
                type="text"
                value={draft.howWeWork?.heading || ""}
                placeholder="Heading"
                onChange={(e) =>
                  updateSection("howWeWork", { heading: e.target.value })
                }
                className="h-10 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
              <input
                type="text"
                value={draft.howWeWork?.highlightedHeading || ""}
                placeholder="Highlighted Heading"
                onChange={(e) =>
                  updateSection("howWeWork", {
                    highlightedHeading: e.target.value,
                  })
                }
                className="h-10 rounded-lg border border-[#E5E7EB] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Description
              </label>
              <textarea
                rows={3}
                value={draft.howWeWork?.description || ""}
                placeholder="A structured and collaborative process..."
                onChange={(e) =>
                  updateSection("howWeWork", { description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                  Left-Side Illustration / Image
                </span>
                <div className="flex items-center gap-3">
                  {draft.howWeWork?.imageUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("howWeWork", { imageUrl: "", imageAlt: "" })
                      }
                      className="cursor-pointer text-xs font-semibold text-[#6B7280] hover:text-[#171717]"
                    >
                      Use Default SVG
                    </button>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16] hover:underline">
                    <Upload className="h-3.5 w-3.5" /> Upload Image
                    <input
                      type="file"
                      accept="image/png,image/webp,image/jpeg,image/avif"
                      className="sr-only"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const res = await productService.uploadImages([f]);
                          const uploaded = res.files?.[0];
                          if (!uploaded) return;
                          updateSection("howWeWork", {
                            imageUrl: uploaded.imageUrl,
                          });
                          toast.success(
                            "Image uploaded! Click Publish Changes to go live."
                          );
                        } catch {
                          toast.error("Failed to upload image.");
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              {draft.howWeWork?.imageUrl ? (
                <img
                  src={resolveCatalogImageUrl(draft.howWeWork.imageUrl)}
                  alt={draft.howWeWork.imageAlt || "How We Work"}
                  className="mx-auto max-h-48 rounded-lg object-contain"
                />
              ) : (
                <p className="py-4 text-center text-xs text-[#6B7280]">
                  Currently using the default SVG machine illustration. Upload
                  an image to replace it.
                </p>
              )}
            </div>
            {(draft.howWeWork?.steps || []).map((step, idx) => {
              const SelectedIcon = getIndustryIcon(step.icon || "Settings");
              return (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenIconIdx(openIconIdx === idx ? null : idx)
                      }
                      title={step.icon || "Select icon"}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#980E16] hover:border-[#980E16]"
                    >
                      <SelectedIcon className="h-5 w-5" />
                    </button>
                    {openIconIdx === idx && (
                      <div className="absolute top-12 left-0 z-30 grid w-52 grid-cols-4 gap-1.5 rounded-xl border border-[#E5E7EB] bg-white p-2 shadow-xl">
                        {INDUSTRY_ICON_NAMES.map((iconName) => {
                          const IconOpt = getIndustryIcon(iconName);
                          return (
                            <button
                              key={iconName}
                              type="button"
                              title={iconName}
                              onClick={() => {
                                const next = [...draft.howWeWork.steps];
                                next[idx] = { ...next[idx], icon: iconName };
                                updateSection("howWeWork", { steps: next });
                                setOpenIconIdx(null);
                              }}
                              className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                                step.icon === iconName
                                  ? "border-[#980E16] bg-[#FFF3F4] text-[#980E16]"
                                  : "border-transparent text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                              }`}
                            >
                              <IconOpt className="h-4.5 w-4.5" />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={step.title}
                    placeholder="Step Title"
                    onChange={(e) => {
                      const next = [...draft.howWeWork.steps];
                      next[idx] = { ...next[idx], title: e.target.value };
                      updateSection("howWeWork", { steps: next });
                    }}
                    className="h-10 w-48 rounded-lg border border-[#E5E7EB] px-3 text-sm font-semibold"
                  />
                  <input
                    type="text"
                    value={step.description}
                    placeholder="Description"
                    onChange={(e) => {
                      const next = [...draft.howWeWork.steps];
                      next[idx] = { ...next[idx], description: e.target.value };
                      updateSection("howWeWork", { steps: next });
                    }}
                    className="h-10 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSection("howWeWork", {
                        steps: draft.howWeWork.steps.filter((_, i) => i !== idx),
                      })
                    }
                    className="cursor-pointer rounded p-2 text-[#980E16]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() =>
                updateSection("howWeWork", {
                  steps: [
                    ...(draft.howWeWork?.steps || []),
                    {
                      icon: "CheckCircle2",
                      title: "",
                      description: "",
                      displayOrder: (draft.howWeWork?.steps?.length || 0) + 1,
                      isVisible: true,
                    },
                  ],
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#980E16]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Step
            </button>
          </div>
        )}

        {activeTab === "purpose" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {["vision", "mission"].map((kind) => {
              const sec = draft.purpose?.[kind] || {};
              const paras = Array.isArray(sec.paragraphs)
                ? sec.paragraphs
                : [sec.description, sec.secondaryDescription].filter(
                    (p) => typeof p === "string" && p.length > 0
                  );

              const setParas = (nextParas) =>
                updateSection("purpose", {
                  [kind]: {
                    ...sec,
                    paragraphs: nextParas,
                  },
                });

              return (
                <div
                  key={kind}
                  className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5"
                >
                  <h4 className="font-heading text-sm font-bold uppercase text-[#980E16]">
                    {kind}
                  </h4>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Heading
                    </label>
                    <input
                      type="text"
                      value={sec.title || ""}
                      onChange={(e) =>
                        updateSection("purpose", {
                          [kind]: {
                            ...sec,
                            title: e.target.value,
                          },
                        })
                      }
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="block text-xs font-semibold">
                      Paragraphs
                    </label>
                    {paras.map((p, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-start gap-2">
                          <textarea
                            rows={3}
                            value={p}
                            autoFocus={idx === paras.length - 1 && p === ""}
                            placeholder={`Enter ${kind} paragraph ${idx + 1}...`}
                            onChange={(e) => {
                              const next = [...paras];
                              next[idx] = e.target.value;
                              setParas(next);
                            }}
                            className="w-full flex-1"
                          />
                          <div className="flex shrink-0 flex-col gap-1 pt-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => {
                                const next = [...paras];
                                [next[idx], next[idx - 1]] = [
                                  next[idx - 1],
                                  next[idx],
                                ];
                                setParas(next);
                              }}
                              title="Move up"
                              className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={idx === paras.length - 1}
                              onClick={() => {
                                const next = [...paras];
                                [next[idx], next[idx + 1]] = [
                                  next[idx + 1],
                                  next[idx],
                                ];
                                setParas(next);
                              }}
                              title="Move down"
                              className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setParas(paras.filter((_, i) => i !== idx))
                              }
                              title="Delete paragraph"
                              className="flex cursor-pointer items-center justify-center rounded border border-[#FECACA] bg-[#FEF2F2] p-1.5 text-[#980E16]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => setParas([...paras, ""])}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-3.5 py-2 text-xs font-semibold text-[#980E16] transition-colors hover:bg-[#980E16] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Paragraph
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "quality" && (() => {
          const q = draft.quality || {};
          const qParas = Array.isArray(q.paragraphs)
            ? q.paragraphs
            : q.description
              ? [q.description]
              : [
                  "Every HF Power Technologies system combines power electronics expertise, laboratory validation, and rugged shop-floor engineering.",
                ];
          const qFeatures = Array.isArray(q.features) ? q.features : [];

          return (
            <div className="space-y-6">
              {/* Left-side Content Controls */}
              <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-heading text-sm font-bold text-[#111111]">
                    Section Heading &amp; Description
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection("quality", {
                        isVisible: q.isVisible === false,
                      })
                    }
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      q.isVisible !== false
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : "bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {q.isVisible !== false ? "Section Visible" : "Section Hidden"}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      value={q.eyebrow ?? "QUALITY & ENGINEERING EXCELLENCE"}
                      onChange={(e) =>
                        updateSection("quality", { eyebrow: e.target.value })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Main Heading
                    </label>
                    <input
                      type="text"
                      value={q.heading ?? "Built for Industrial Precision."}
                      onChange={(e) =>
                        updateSection("quality", { heading: e.target.value })
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold">
                    Description Paragraphs
                  </label>
                  {qParas.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        value={p}
                        onChange={(e) => {
                          const next = [...qParas];
                          next[idx] = e.target.value;
                          updateSection("quality", { paragraphs: next });
                        }}
                        className="w-full flex-1"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateSection("quality", {
                            paragraphs: qParas.filter((_, i) => i !== idx),
                          })
                        }
                        title="Delete paragraph"
                        className="mt-1 cursor-pointer rounded border border-[#FECACA] bg-[#FEF2F2] p-2 text-[#980E16]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateSection("quality", { paragraphs: [...qParas, ""] })
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-3 py-1.5 text-xs font-semibold text-[#980E16]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Paragraph
                  </button>
                </div>
              </div>

              {/* Right-side Feature Cards */}
              <div className="space-y-4">
                {qFeatures.map((f, idx) => {
                  const isActive = f.isVisible !== false && f.isActive !== false;
                  const move = (dir) => {
                    const target = idx + dir;
                    if (target < 0 || target >= qFeatures.length) return;
                    const next = [...qFeatures];
                    [next[idx], next[target]] = [next[target], next[idx]];
                    updateSection("quality", {
                      features: next.map((item, i) => ({
                        ...item,
                        displayOrder: i + 1,
                      })),
                    });
                  };
                  return (
                    <div
                      key={idx}
                      className={`space-y-3 rounded-xl border p-4 ${
                        isActive
                          ? "border-[#E5E7EB] bg-white"
                          : "border-[#E5E7EB] bg-[#F9FAFB] opacity-75"
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                        <div className="relative sm:col-span-3">
                          <label className="mb-1 block text-xs font-semibold">
                            Icon
                          </label>
                          {(() => {
                            const SelectedIcon = getIndustryIcon(
                              f.icon || "ShieldCheck"
                            );
                            const pickerKey = `quality-${idx}`;
                            const isOpen = openIconIdx === pickerKey;
                            return (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenIconIdx(isOpen ? null : pickerKey)
                                  }
                                  className="flex h-12 w-full cursor-pointer items-center justify-center rounded-lg bg-[#F6F6F6] text-[#980E16] transition-colors hover:bg-[#F1F1F1]"
                                  title="Choose icon"
                                >
                                  <SelectedIcon className="h-5 w-5" />
                                </button>
                                {isOpen && (
                                  <div className="absolute top-[74px] left-0 z-30 grid w-[220px] grid-cols-4 gap-2 rounded-xl border border-[#E5E7EB] bg-white p-2.5 shadow-xl">
                                    {INDUSTRY_ICON_NAMES.map((name) => {
                                      const OptIcon = getIndustryIcon(name);
                                      const active = f.icon === name;
                                      return (
                                        <button
                                          key={name}
                                          type="button"
                                          title={name}
                                          onClick={() => {
                                            const next = [...qFeatures];
                                            next[idx] = {
                                              ...next[idx],
                                              icon: name,
                                            };
                                            updateSection("quality", {
                                              features: next,
                                            });
                                            setOpenIconIdx(null);
                                          }}
                                          className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                                            active
                                              ? "border-[#980E16] bg-[#980E16] text-white"
                                              : "border-[#E5E7EB] bg-[#F9FAFB] text-[#111111] hover:border-[#980E16] hover:text-[#980E16]"
                                          }`}
                                        >
                                          <OptIcon className="h-4 w-4" />
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </>
                            );
                          })()}
                        </div>
                        <div className="sm:col-span-9">
                          <label className="mb-1 block text-xs font-semibold">
                            Feature Title
                          </label>
                          <input
                            type="text"
                            value={f.title || ""}
                            placeholder="Feature Title"
                            onChange={(e) => {
                              const next = [...qFeatures];
                              next[idx] = { ...next[idx], title: e.target.value };
                              updateSection("quality", { features: next });
                            }}
                            className="w-full font-semibold"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Feature Description
                        </label>
                        <textarea
                          rows={2}
                          value={f.description || ""}
                          onChange={(e) => {
                            const next = [...qFeatures];
                            next[idx] = {
                              ...next[idx],
                              description: e.target.value,
                            };
                            updateSection("quality", { features: next });
                          }}
                          className="w-full"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF0F4] pt-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#525252]">
                            Order #{idx + 1}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => move(-1)}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                          >
                            ↑ Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === qFeatures.length - 1}
                            onClick={() => move(1)}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                          >
                            ↓ Down
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...qFeatures];
                              next[idx] = {
                                ...next[idx],
                                isVisible: !isActive,
                                isActive: !isActive,
                              };
                              updateSection("quality", { features: next });
                            }}
                            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                              isActive
                                ? "bg-[#ECFDF3] text-[#15803D]"
                                : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSection("quality", {
                                features: qFeatures
                                  .filter((_, i) => i !== idx)
                                  .map((item, i) => ({
                                    ...item,
                                    displayOrder: i + 1,
                                  })),
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#980E16]"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    updateSection("quality", {
                      features: [
                        ...qFeatures,
                        {
                          icon: "ShieldCheck",
                          title: "",
                          description: "",
                          displayOrder: qFeatures.length + 1,
                          isVisible: true,
                        },
                      ],
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-4 py-2 text-xs font-semibold text-[#980E16] hover:bg-[#980E16] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Feature
                </button>
              </div>
            </div>
          );
        })()}

        {activeTab === "faqSection" && (() => {
          const fs = draft.faqSection || {};
          const items = Array.isArray(fs.items) ? fs.items : [];
          return (
            <div className="space-y-5">
              {/* Section Heading & Visibility */}
              <div className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-heading text-sm font-bold text-[#111111]">
                    FAQ Section Settings
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      updateSection("faqSection", {
                        isVisible: fs.isVisible === false,
                      })
                    }
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                      fs.isVisible !== false
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : "bg-[#FFFBEB] text-[#B45309]"
                    }`}
                  >
                    {fs.isVisible !== false ? "Section Visible" : "Section Hidden"}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Eyebrow
                    </label>
                    <input
                      type="text"
                      value={fs.eyebrow ?? "FAQ"}
                      onChange={(e) =>
                        updateSection("faqSection", { eyebrow: e.target.value })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold">
                      Heading
                    </label>
                    <input
                      type="text"
                      value={fs.heading ?? "Frequently Asked Questions"}
                      onChange={(e) =>
                        updateSection("faqSection", { heading: e.target.value })
                      }
                      className="w-full"
                    />
                  </div>
                </div>
              </div>

              {/* FAQ Items */}
              <div className="space-y-4">
                {items.map((faq, idx) => {
                  const isActive =
                    faq.isVisible !== false &&
                    faq.isActive !== false &&
                    faq.isPublished !== false;
                  const move = (dir) => {
                    const target = idx + dir;
                    if (target < 0 || target >= items.length) return;
                    const next = [...items];
                    [next[idx], next[target]] = [next[target], next[idx]];
                    updateSection("faqSection", {
                      items: next.map((item, i) => ({
                        ...item,
                        displayOrder: i + 1,
                      })),
                    });
                  };
                  return (
                    <div
                      key={faq.id || idx}
                      className={`space-y-3 rounded-xl border p-4 ${
                        isActive
                          ? "border-[#E5E7EB] bg-white"
                          : "border-[#E5E7EB] bg-[#F9FAFB] opacity-75"
                      }`}
                    >
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Question
                        </label>
                        <input
                          type="text"
                          value={faq.question || ""}
                          placeholder="Question"
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = {
                              ...next[idx],
                              question: e.target.value,
                            };
                            updateSection("faqSection", { items: next });
                          }}
                          className="w-full font-semibold"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">
                          Answer
                        </label>
                        <textarea
                          rows={2}
                          value={faq.answer || ""}
                          placeholder="Answer"
                          onChange={(e) => {
                            const next = [...items];
                            next[idx] = { ...next[idx], answer: e.target.value };
                            updateSection("faqSection", { items: next });
                          }}
                          className="w-full"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF0F4] pt-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-[#525252]">
                            Order #{idx + 1}
                          </span>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => move(-1)}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                          >
                            ↑ Up
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => move(1)}
                            className="cursor-pointer rounded border border-[#E5E7EB] px-2 py-1 text-xs disabled:opacity-40"
                          >
                            ↓ Down
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...items];
                              next[idx] = {
                                ...next[idx],
                                isVisible: !isActive,
                                isActive: !isActive,
                                isPublished: !isActive,
                              };
                              updateSection("faqSection", { items: next });
                            }}
                            className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
                              isActive
                                ? "bg-[#ECFDF3] text-[#15803D]"
                                : "bg-[#FFFBEB] text-[#B45309]"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSection("faqSection", {
                                items: items
                                  .filter((_, i) => i !== idx)
                                  .map((item, i) => ({
                                    ...item,
                                    displayOrder: i + 1,
                                  })),
                              })
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 text-xs font-semibold text-[#980E16]"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    updateSection("faqSection", {
                      items: [
                        ...items,
                        {
                          id: `faq-${Date.now()}`,
                          question: "",
                          answer: "",
                          displayOrder: items.length + 1,
                          isVisible: true,
                          isPublished: true,
                        },
                      ],
                    })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#980E16]/30 bg-[#FFF3F4] px-4 py-2 text-xs font-semibold text-[#980E16] hover:bg-[#980E16] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add FAQ
                </button>
              </div>
            </div>
          );
        })()}

        {activeTab === "seo" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280]">
                Meta Title
              </label>
              <input
                type="text"
                value={draft.seo?.metaTitle || ""}
                onChange={(e) =>
                  updateSection("seo", { metaTitle: e.target.value })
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
                value={draft.seo?.metaDescription || ""}
                onChange={(e) =>
                  updateSection("seo", { metaDescription: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
              />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminAboutUs;
