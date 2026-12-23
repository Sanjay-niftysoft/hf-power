import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Factory,
  FileText,
  Images,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Layers,
  Settings,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { enquiryAdminService } from "../../services/enquiryAdminService";

const NAV_ITEMS = [
  { to: "/admin/dashboard", label: "Dashboard Overview", icon: LayoutDashboard },
  { to: "/admin/enquiries", label: "Enquiries", icon: Inbox, hasBadge: true },
  { to: "/admin/about-us", label: "About Us", icon: FileText },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/applications", label: "Applications", icon: Layers },
  { to: "/admin/industries", label: "Industries", icon: Factory },
  { to: "/admin/gallery", label: "Gallery", icon: Images },
  { to: "/admin/clients", label: "Clients", icon: Building2 },
  { to: "/admin/blogs", label: "Blog Management", icon: Newspaper },
];

function AdminLayout({ title = "Admin Dashboard", unreadCountProp, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [unreadCount, setUnreadCount] = useState(unreadCountProp ?? 0);

  useEffect(() => {
    if (typeof unreadCountProp === "number") {
      setUnreadCount(unreadCountProp);
    }
  }, [unreadCountProp]);

  useEffect(() => {
    let active = true;
    const fetchUnread = async () => {
      try {
        const res = await enquiryAdminService.getStats();
        if (active && res?.stats) {
          setUnreadCount(res.stats.notVisited || 0);
        }
      } catch {
        // ignore background poll errors
      }
    };
    fetchUnread();
    const timer = setInterval(fetchUnread, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully.");
    navigate("/admin/login", { replace: true });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const match = NAV_ITEMS.find((item) =>
      item.label.toLowerCase().includes(q)
    );
    if (match) {
      navigate(match.to);
      setSearchQuery("");
    }
  };

  const initials = (admin?.name || "A")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderSidebar = (isMobile = false) => {
    const isMini = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col justify-between p-4">
        <div className="flex-1 overflow-hidden">
          {/* Brand */}
          <div className="mb-5 flex items-center justify-between border-b border-[#EDF0F4] pb-4">
            <Link
              to="/admin/dashboard"
              className={`flex items-center gap-3 ${isMini ? "mx-auto" : ""}`}
            >
              <img
                src="/demo/hf-power/logo/HFpowerlogo.png"
                alt="HF Power"
                className={isMini ? "h-8 w-auto object-contain" : "h-10 w-auto object-contain"}
              />
            </Link>
            {isMobile && (
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-[#414854] hover:bg-[#F6F8FA]"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Nav Links */}
          <nav className="space-y-1" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={isMini ? item.label : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex h-[40px] items-center rounded-[10px] text-[14px] font-medium transition-all duration-200 ${
                      isMini ? "justify-center px-0" : "justify-between px-3.5"
                    } ${
                      isActive
                        ? "admin-nav-active"
                        : "text-[#414854] hover:translate-x-[3px] hover:bg-[#FFF3F4] hover:text-[#980E16]"
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5 shrink-0 stroke-[1.8]" />
                    {!isMini && <span className="truncate">{item.label}</span>}
                  </span>
                  {!isMini && item.hasBadge && unreadCount > 0 && (
                    <span className="rounded-full bg-[#FFF3F4] px-2 py-0.5 text-xs font-bold text-[#980E16] group-[.admin-nav-active]:bg-white/95">
                      {unreadCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="mt-4 space-y-1.5 border-t border-[#EDF0F4] pt-4">
          <Link
            to="/"
            target="_blank"
            title={isMini ? "View Website" : undefined}
            className={`flex h-[44px] items-center rounded-[12px] text-[14px] font-medium text-[#414854] transition-colors hover:bg-[#F6F8FA] hover:text-[#172033] ${
              isMini ? "justify-center px-0" : "gap-3 px-4"
            }`}
          >
            <ExternalLink className="h-4.5 w-4.5 shrink-0" />
            {!isMini && <span>View Website</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title={isMini ? "Logout" : undefined}
            className={`flex h-[44px] w-full cursor-pointer items-center rounded-[12px] text-[14px] font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2] ${
              isMini ? "justify-center px-0" : "gap-3 px-4"
            }`}
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            {!isMini && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-shell flex min-h-[100dvh] gap-5 p-4 md:gap-6 md:p-5 lg:p-6">
      {/* Desktop Floating Sidebar */}
      <aside
        className={`admin-surface sticky top-5 hidden min-h-[calc(100dvh-2.5rem)] self-start shrink-0 rounded-[20px] transition-[width] duration-250 md:block lg:top-6 lg:min-h-[calc(100dvh-3rem)] ${
          collapsed ? "w-[80px]" : "w-[272px]"
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#172033]/35 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 m-3 h-[calc(100dvh-1.5rem)] w-[276px] rounded-[20px] bg-white shadow-2xl">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Right Column: Floating Header + Breadcrumb + Main Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* Floating Top Header */}
        <header className="admin-surface flex h-[76px] items-center justify-between gap-4 rounded-[18px] px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="cursor-pointer rounded-[10px] border border-[#E8ECF1] p-2 text-[#414854] hover:bg-[#F6F8FA] md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="hidden cursor-pointer rounded-[10px] border border-[#E8ECF1] p-2 text-[#414854] transition-colors hover:bg-[#FFF3F4] hover:text-[#980E16] md:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-5 w-5" />
              ) : (
                <PanelLeftClose className="h-5 w-5" />
              )}
            </button>
            <h1 className="truncate font-heading text-[20px] font-semibold tracking-tight text-[#172033] md:text-[22px]">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Global Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden lg:block"
            >
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CMS..."
                className="h-[42px] w-60 rounded-[12px] border border-[#E8ECF1] bg-[#F6F8FA] pr-3 pl-9 text-sm text-[#172033] placeholder-[#94A3B8] outline-none transition-all focus:border-[#980E16] focus:bg-white focus:ring-2 focus:ring-[#980E16]/10"
              />
            </form>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex cursor-pointer items-center gap-2.5 rounded-[12px] border border-[#E8ECF1] bg-white px-2.5 py-1.5 transition-colors hover:bg-[#F9FAFB]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#980E16] text-xs font-bold text-white">
                  {initials}
                </span>
                <div className="hidden text-left sm:block">
                  <p className="text-[13.5px] font-semibold leading-tight text-[#172033]">
                    {admin?.name || "Admin"}
                  </p>
                  <p className="text-[11.5px] leading-tight text-[#6B7280]">
                    Administrator
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-[#6B7280]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 z-40 mt-2 w-60 rounded-[14px] border border-[#E8ECF1] bg-white p-2 shadow-[0_16px_48px_rgba(15,23,42,0.14)]">
                  <div className="border-b border-[#EDF0F4] px-3 py-2.5">
                    <p className="text-sm font-semibold text-[#172033]">
                      {admin?.name || "Admin"}
                    </p>
                    <p className="truncate text-xs text-[#6B7280]">
                      {admin?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2 rounded-[10px] px-3 py-2 text-left text-sm font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Floating Breadcrumb Bar */}
        <nav
          aria-label="Breadcrumb"
          className="admin-surface flex h-[52px] items-center gap-2 rounded-[12px] px-5 text-[14px]"
        >
          <Link
            to="/admin/dashboard"
            className="text-[#6B7280] transition-colors hover:text-[#980E16]"
          >
            Home
          </Link>
          <ChevronRight className="h-4 w-4 text-[#94A3B8]" />
          <span className="truncate font-semibold text-[#172033]">
            {location.pathname === "/admin/dashboard" ? "Dashboard" : title}
          </span>
        </nav>

        {/* Main Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;
