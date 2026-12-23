import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Factory,
  FileText,
  Images,
  Inbox,
  Layers,
  MailCheck,
  Newspaper,
  Package,
  Pencil,
  Plus,
  RefreshCw,
} from "lucide-react";
import AdminLayout from "../components/admin/AdminLayout";
import { useAuth } from "../context/AuthContext";
import { dashboardService } from "../services/dashboardService";
import { formatIST } from "../services/enquiryAdminService";

function resolveImageUrl(input) {
  if (!input) return "";
  const url = typeof input === "string" ? input : input?.url || input?.src || "";
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/uploads/")) {
    const base = import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "")
      : "http://localhost:5000";
    return `${base}${url}`;
  }
  return url;
}

const MODULE_BADGE_STYLES = {
  Products: "bg-[#FFF3F4] text-[#980E16]",
  Applications: "bg-[#EFF6FF] text-[#2563EB]",
  Industries: "bg-[#F5F3FF] text-[#7C3AED]",
  Gallery: "bg-[#F0FDFA] text-[#0D9488]",
  Clients: "bg-[#ECFDF3] text-[#15803D]",
  Blogs: "bg-[#EEF2FF] text-[#4F46E5]",
  "About Us": "bg-[#F8FAFC] text-[#475569]",
};

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-24 rounded-2xl border border-[#E8ECF1] bg-white" />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-[155px] rounded-2xl border border-[#E8ECF1] bg-white p-6"
          >
            <div className="h-10 w-10 rounded-full bg-[#F1F5F9]" />
            <div className="mt-5 h-7 w-16 rounded bg-[#F1F5F9]" />
            <div className="mt-2 h-4 w-28 rounded bg-[#F1F5F9]" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-24 rounded-xl border border-[#E8ECF1] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

function Dashboard() {
  const { admin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadOverview = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const res = await dashboardService.getOverview();
      setData(res);
      setError("");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load dashboard overview. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
    const timer = setInterval(() => loadOverview(false), 30000);
    const handleFocus = () => loadOverview(false);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [loadOverview]);

  const enquiries = data?.enquiries || {
    total: 0,
    today: 0,
    notVisited: 0,
    visited: 0,
    replied: 0,
    followUp: 0,
    completed: 0,
  };

  const contentCards = [
    {
      label: "Products",
      icon: Package,
      to: "/admin/products",
      iconBg: "bg-[#FFF3F4]",
      iconColor: "text-[#980E16]",
      total: data?.products?.total ?? 0,
      meta: [
        { label: "Published", value: data?.products?.published ?? 0 },
        { label: "Draft", value: data?.products?.drafts ?? 0 },
      ],
    },
    {
      label: "Applications",
      icon: Layers,
      to: "/admin/applications",
      iconBg: "bg-[#EFF6FF]",
      iconColor: "text-[#2563EB]",
      total: data?.applications?.total ?? 0,
      meta: [
        { label: "Published", value: data?.applications?.published ?? 0 },
        { label: "Draft", value: data?.applications?.drafts ?? 0 },
      ],
    },
    {
      label: "Industries",
      icon: Factory,
      to: "/admin/industries",
      iconBg: "bg-[#F5F3FF]",
      iconColor: "text-[#7C3AED]",
      total: data?.industries?.total ?? 0,
      meta: [
        { label: "Published", value: data?.industries?.published ?? 0 },
        { label: "Draft", value: data?.industries?.drafts ?? 0 },
      ],
    },
    {
      label: "Gallery",
      icon: Images,
      to: "/admin/gallery",
      iconBg: "bg-[#F0FDFA]",
      iconColor: "text-[#0D9488]",
      total: data?.gallery?.total ?? 0,
      meta: [
        { label: "Published", value: data?.gallery?.published ?? 0 },
        { label: "Draft", value: data?.gallery?.drafts ?? 0 },
      ],
    },
    {
      label: "Clients",
      icon: Building2,
      to: "/admin/clients",
      iconBg: "bg-[#ECFDF3]",
      iconColor: "text-[#15803D]",
      total: data?.clients?.total ?? 0,
      meta: [
        { label: "Published", value: data?.clients?.published ?? 0 },
        { label: "Marquee", value: data?.clients?.marquee ?? 0 },
      ],
    },
    {
      label: "Blogs",
      icon: Newspaper,
      to: "/admin/blogs",
      iconBg: "bg-[#EEF2FF]",
      iconColor: "text-[#4F46E5]",
      total: data?.blogs?.total ?? 0,
      meta: [
        { label: "Published", value: data?.blogs?.published ?? 0 },
        { label: "Draft", value: data?.blogs?.drafts ?? 0 },
      ],
    },
  ];

  const enquiryCards = [
    {
      label: "Total Enquiries",
      value: enquiries.total,
      icon: Inbox,
      to: "/admin/enquiries",
    },
    {
      label: "Today's Enquiries",
      value: enquiries.today,
      icon: Calendar,
      to: "/admin/enquiries?dateRange=today",
    },
    {
      label: "Not Visited",
      value: enquiries.notVisited,
      icon: EyeOff,
      to: "/admin/enquiries?readStatus=not_visited",
      highlight: true,
    },
    {
      label: "Visited",
      value: enquiries.visited,
      icon: Eye,
      to: "/admin/enquiries?readStatus=visited",
    },
    {
      label: "Replied",
      value: enquiries.replied,
      icon: MailCheck,
      to: "/admin/enquiries?replied=true",
    },
    {
      label: "Follow-up",
      value: enquiries.followUp,
      icon: CalendarClock,
      to: "/admin/enquiries?enquiryStatus=Follow-up",
    },
    {
      label: "Completed",
      value: enquiries.completed,
      icon: CheckCircle2,
      to: "/admin/enquiries?enquiryStatus=Completed",
    },
  ];

  const quickActions = [
    { label: "Add Product", icon: Plus, to: "/admin/products/add" },
    { label: "Add Application", icon: Plus, to: "/admin/applications/add" },
    { label: "Add Industry", icon: Factory, to: "/admin/industries" },
    { label: "Upload Gallery Image", icon: Images, to: "/admin/gallery" },
    { label: "Add Client", icon: Building2, to: "/admin/clients" },
    { label: "Create Blog", icon: Newspaper, to: "/admin/blogs/create" },
    {
      label: "Edit About Us",
      icon: FileText,
      to: "/admin/about-us",
      sub: data?.aboutUs?.updatedAt
        ? `Updated ${formatIST(data.aboutUs.updatedAt)}`
        : null,
    },
    {
      label: "View Website",
      icon: ExternalLink,
      href: "/demo/hf-power",
    },
  ];

  return (
    <AdminLayout title="Dashboard" unreadCountProp={enquiries.notVisited}>
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-6">
          {/* Error Banner */}
          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#980E16]">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => loadOverview(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#980E16] shadow-sm hover:bg-[#FFF3F4]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}

          {/* 1. Welcome Back Section */}
          <div className="rounded-2xl border border-[#E8ECF1] bg-white px-6 py-5 shadow-[0_2px_6px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#172033] sm:text-2xl">
                  Welcome back, {admin?.name || "Admin"}
                </h2>
                <p className="mt-1 text-sm text-[#6B7280]">
                  {admin?.email} &bull; Last login:{" "}
                  {admin?.lastLogin ? formatIST(admin.lastLogin) : "First login"}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                {data?.testMode && (
                  <span className="rounded-full bg-[#FEF2F2] px-3.5 py-1.5 text-xs font-semibold text-[#980E16]">
                    Test Mode: {data.testEmail}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => loadOverview(true)}
                  disabled={refreshing}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8ECF1] bg-white px-3 py-1.5 text-xs font-semibold text-[#414854] transition-colors hover:border-[#980E16]/40 hover:text-[#980E16]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* 2. Website Content Overview */}
          <section>
            <div className="mb-3.5 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#172033]">
                Website Content Overview
              </h3>
              <span className="text-xs font-medium text-[#6B7280]">
                Live CMS statistics
              </span>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {contentCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.label}
                    to={card.to}
                    className="group flex min-h-[155px] flex-col justify-between rounded-2xl border border-[#E8ECF1] bg-white p-[22px] transition-all duration-[280ms] ease-out hover:-translate-y-[5px] hover:border-[#980E16]/25"
                    style={{
                      boxShadow:
                        "0 2px 6px rgba(15,23,42,0.03), 0 8px 20px rgba(15,23,42,0.04)",
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-full ${card.iconBg}`}
                      >
                        <Icon className={`h-5 w-5 ${card.iconColor}`} />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-[#94A3B8] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#980E16]" />
                    </div>

                    <div className="mt-4">
                      <p className="font-heading text-[32px] leading-none font-bold text-[#172033]">
                        {card.total}
                      </p>
                      <p className="mt-1.5 text-[17px] font-semibold text-[#172033]">
                        {card.label}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#EDF0F4] pt-2.5 text-[13px] text-[#6B7280]">
                      {card.meta.map((m) => (
                        <span key={m.label}>
                          {m.label}:{" "}
                          <strong className="font-semibold text-[#172033]">
                            {m.value}
                          </strong>
                        </span>
                      ))}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 3. Enquiry Overview */}
          <section>
            <h3 className="mb-3.5 font-heading text-lg font-bold text-[#172033]">
              Enquiry Overview
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {enquiryCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.label}
                    to={card.to}
                    className={`group rounded-xl border bg-white p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                      card.highlight && card.value > 0
                        ? "border-[#980E16]/40 hover:border-[#980E16]"
                        : "border-[#E8ECF1] hover:border-[#980E16]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                        {card.label}
                      </span>
                      <Icon
                        className={`h-4 w-4 ${
                          card.highlight ? "text-[#980E16]" : "text-[#414854]"
                        }`}
                      />
                    </div>
                    <p className="mt-2.5 font-heading text-3xl font-bold text-[#172033]">
                      {card.value}
                    </p>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 4. Recent Enquiries */}
          <div className="rounded-2xl border border-[#E8ECF1] bg-white p-6 shadow-[0_2px_6px_rgba(15,23,42,0.03)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#172033]">
                Recent Enquiries
              </h3>
              <Link
                to="/admin/enquiries"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#980E16] hover:underline"
              >
                <span>View All Enquiries</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {!data?.recentEnquiries?.length ? (
              <p className="py-8 text-center text-sm text-[#6B7280]">
                No enquiries received yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#EDF0F4] text-xs font-semibold text-[#6B7280] uppercase">
                    <tr>
                      <th className="py-3 pr-4">Enquiry ID</th>
                      <th className="py-3 pr-4">Customer Name</th>
                      <th className="py-3 pr-4">Subject</th>
                      <th className="py-3 pr-4">Received Date</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF0F4]">
                    {data.recentEnquiries.map((item) => {
                      const unread = item.readStatus === "not_visited";
                      return (
                        <tr
                          key={item._id}
                          className={
                            unread ? "bg-[#FEF2F2]/40 font-semibold" : ""
                          }
                        >
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <Link
                              to={`/admin/enquiries/${item._id}`}
                              className="text-[#980E16] hover:underline"
                            >
                              {item.enquiryId}
                            </Link>
                          </td>
                          <td className="py-3 pr-4 text-[#172033]">
                            {item.fullName || item.name}
                          </td>
                          <td className="py-3 pr-4 text-[#414854]">
                            {item.subject || "—"}
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap text-[#6B7280]">
                            {formatIST(item.createdAt)}
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <span className="rounded-full bg-[#F5F6F8] px-2.5 py-1 text-xs font-medium text-[#414854]">
                              {item.enquiryStatus}
                            </span>
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <Link
                              to={`/admin/enquiries/${item._id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E8ECF1] px-2.5 py-1 text-xs font-semibold text-[#414854] transition-colors hover:border-[#980E16] hover:text-[#980E16]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 5. Recently Updated Content */}
          <div className="rounded-2xl border border-[#E8ECF1] bg-white p-6 shadow-[0_2px_6px_rgba(15,23,42,0.03)]">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#172033]">
                Recently Updated Content
              </h3>
              <span className="text-xs font-medium text-[#6B7280]">
                Latest 8 updates across CMS
              </span>
            </div>

            {!data?.recentContent?.length ? (
              <p className="py-8 text-center text-sm text-[#6B7280]">
                No content updates found yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#EDF0F4] text-xs font-semibold text-[#6B7280] uppercase">
                    <tr>
                      <th className="py-3 pr-4">Content</th>
                      <th className="py-3 pr-4">Module</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 pr-4">Last Updated</th>
                      <th className="py-3 text-right">Edit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF0F4]">
                    {data.recentContent.map((item) => {
                      const imgUrl = resolveImageUrl(item.thumbnail);
                      return (
                        <tr
                          key={`${item.module}-${item.id}`}
                          className="transition-colors hover:bg-[#F9FAFB]"
                        >
                          <td className="py-3 pr-4">
                            <div className="flex items-center gap-3">
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={item.title}
                                  className="h-9 w-9 shrink-0 rounded-lg border border-[#E8ECF1] object-cover"
                                />
                              ) : (
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E8ECF1] bg-[#F6F8FA] text-[#6B7280]">
                                  <FileText className="h-4 w-4" />
                                </div>
                              )}
                              <span className="max-w-[260px] truncate font-medium text-[#172033]">
                                {item.title}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                MODULE_BADGE_STYLES[item.module] ||
                                "bg-[#F5F6F8] text-[#414854]"
                              }`}
                            >
                              {item.module}
                            </span>
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <span
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                item.isPublished
                                  ? "bg-[#ECFDF3] text-[#15803D]"
                                  : "bg-[#FFFBEB] text-[#B45309]"
                              }`}
                            >
                              {item.isPublished ? "Published" : "Draft"}
                            </span>
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap text-[#6B7280]">
                            {item.updatedAt ? formatIST(item.updatedAt) : "—"}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            <Link
                              to={item.editUrl}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E8ECF1] px-2.5 py-1 text-xs font-semibold text-[#414854] transition-colors hover:border-[#980E16] hover:text-[#980E16]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* 6. Quick Actions */}
          <div className="rounded-2xl border border-[#E8ECF1] bg-white p-6 shadow-[0_2px_6px_rgba(15,23,42,0.03)]">
            <h3 className="mb-4 font-heading text-lg font-bold text-[#172033]">
              Quick Actions
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {quickActions.map((action) => {
                const Icon = action.icon;
                const inner = (
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF3F4] text-[#980E16] transition-colors group-hover:bg-[#980E16] group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#172033] group-hover:text-[#980E16]">
                        {action.label}
                      </p>
                      {action.sub && (
                        <p className="truncate text-[11px] text-[#6B7280]">
                          {action.sub}
                        </p>
                      )}
                    </div>
                  </div>
                );

                if (action.href) {
                  return (
                    <a
                      key={action.label}
                      href={action.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group rounded-xl border border-[#E8ECF1] bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#980E16]/40 hover:bg-[#FFFBFB]"
                    >
                      {inner}
                    </a>
                  );
                }

                return (
                  <Link
                    key={action.label}
                    to={action.to}
                    className="group rounded-xl border border-[#E8ECF1] bg-white p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#980E16]/40 hover:bg-[#FFFBFB]"
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default Dashboard;
