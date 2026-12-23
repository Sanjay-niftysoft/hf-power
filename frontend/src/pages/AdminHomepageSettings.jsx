import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import { homepageService } from "../services/homepageService";

const EMPTY_SETTINGS = {
  applications: {
    eyebrow: "APPLICATIONS",
    heading: "What do you need to heat?",
    description:
      "Explore our range of induction heating applications designed for industrial manufacturing, material processing and specialised heat treatment requirements. Our equipment supports a variety of processes, from localised surface hardening to billet heating and metal melting.",
    initialVisibleCount: 6,
    viewAllButtonText: "View All Applications",
    isVisible: true,
  },
  products: {
    eyebrow: "FEATURED PRODUCT",
    autoplay: true,
    autoplayDuration: 6000,
    showNavigationControls: true,
    isVisible: true,
  },
  industries: {
    eyebrow: "INDUSTRIES WE SERVE",
    heading: "Induction Heating Across Industries",
    description:
      "Induction heating equipment engineered for automotive, forging, electrical, and metallurgical manufacturing.",
    viewAllButtonText: "View All Industries",
    isVisible: true,
  },
};

function AdminHomepageSettings() {
  const [settings, setSettings] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    homepageService
      .getSettings()
      .then((response) => {
        if (active && response.settings) setSettings(response.settings);
      })
      .catch(() => toast.error("Failed to load homepage settings."))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (section, field, value) => {
    setSettings((current) => ({
      ...current,
      [section]: { ...current[section], [field]: value },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await homepageService.updateSettings(settings);
      setSettings(response.settings);
      toast.success("Homepage settings saved.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to save homepage settings."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Homepage Settings">
        <div className="py-16">
          <Loader />
        </div>
      </AdminLayout>
    );
  }

  const textField = (section, field, label, multiline = false) => (
    <label className="block text-xs font-semibold text-[#6B7280]">
      {label}
      {multiline ? (
        <textarea
          rows={3}
          value={settings[section]?.[field] || ""}
          onChange={(event) => updateField(section, field, event.target.value)}
          className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm font-normal text-[#171717]"
        />
      ) : (
        <input
          type="text"
          value={settings[section]?.[field] || ""}
          onChange={(event) => updateField(section, field, event.target.value)}
          className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm font-normal text-[#171717]"
        />
      )}
    </label>
  );

  const visibleToggle = (section) => (
    <label className="flex items-center gap-2 text-sm font-medium text-[#171717]">
      <input
        type="checkbox"
        checked={settings[section]?.isVisible !== false}
        onChange={(event) =>
          updateField(section, "isVisible", event.target.checked)
        }
      />
      Show section on homepage
    </label>
  );

  return (
    <AdminLayout title="Homepage Settings">
      <form onSubmit={handleSave} className="space-y-6">
        <p className="text-sm text-[#6B7280]">
          Edit homepage section copy and display behavior. Catalog records,
          images and ordering remain managed in their respective sections.
        </p>

        <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            Applications Section
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {textField("applications", "eyebrow", "Eyebrow")}
            {textField("applications", "heading", "Section heading")}
            <div className="md:col-span-2">
              {textField("applications", "description", "Description", true)}
            </div>
            <label className="block text-xs font-semibold text-[#6B7280]">
              Initial visible card count
              <input
                type="number"
                min="1"
                max="20"
                value={settings.applications?.initialVisibleCount || 6}
                onChange={(event) =>
                  updateField(
                    "applications",
                    "initialVisibleCount",
                    Number(event.target.value) || 1
                  )
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm font-normal text-[#171717]"
              />
            </label>
            {textField(
              "applications",
              "viewAllButtonText",
              "View all button text"
            )}
          </div>
          {visibleToggle("applications")}
        </section>

        <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            Featured Products Section
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {textField("products", "eyebrow", "Eyebrow")}
            <label className="block text-xs font-semibold text-[#6B7280]">
              Carousel duration (milliseconds)
              <input
                type="number"
                min="1000"
                max="60000"
                step="500"
                value={settings.products?.autoplayDuration || 6000}
                onChange={(event) =>
                  updateField(
                    "products",
                    "autoplayDuration",
                    Number(event.target.value) || 6000
                  )
                }
                className="mt-1 h-10 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm font-normal text-[#171717]"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-6">
            {visibleToggle("products")}
            <label className="flex items-center gap-2 text-sm font-medium text-[#171717]">
              <input
                type="checkbox"
                checked={settings.products?.autoplay !== false}
                onChange={(event) =>
                  updateField("products", "autoplay", event.target.checked)
                }
              />
              Enable carousel autoplay
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#171717]">
              <input
                type="checkbox"
                checked={settings.products?.showNavigationControls !== false}
                onChange={(event) =>
                  updateField(
                    "products",
                    "showNavigationControls",
                    event.target.checked
                  )
                }
              />
              Show carousel controls
            </label>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-[#E5E7EB] bg-white p-5">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            Industries Section
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {textField("industries", "eyebrow", "Eyebrow")}
            {textField("industries", "heading", "Section heading")}
            <div className="md:col-span-2">
              {textField("industries", "description", "Description", true)}
            </div>
            {textField("industries", "viewAllButtonText", "View all link text")}
          </div>
          {visibleToggle("industries")}
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#980E16] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Homepage Settings"}
          </button>
        </div>
      </form>
    </AdminLayout>
  );
}

export default AdminHomepageSettings;
