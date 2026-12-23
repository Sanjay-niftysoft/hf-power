import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Eye,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import {
  enquiryAdminService,
  formatIST,
} from "../services/enquiryAdminService";

function AdminEnquiries() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [readStatus, setReadStatus] = useState(
    searchParams.get("readStatus") || ""
  );
  const [enquiryStatus, setEnquiryStatus] = useState(
    searchParams.get("enquiryStatus") || ""
  );
  const [dateRange, setDateRange] = useState(
    searchParams.get("dateRange") || ""
  );
  const [replied] = useState(searchParams.get("replied") || "");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const [data, setData] = useState({ items: [], unreadCount: 0, pagination: { page: 1, totalPages: 1, total: 0 } });
  const [loading, setLoading] = useState(true);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await enquiryAdminService.list({
        page,
        limit,
        search,
        readStatus,
        enquiryStatus,
        dateRange,
        replied,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, readStatus, enquiryStatus, dateRange, replied]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const clearFilters = () => {
    setSearch("");
    setReadStatus("");
    setEnquiryStatus("");
    setDateRange("");
    setPage(1);
    setSearchParams({});
  };

  const handleDelete = async (id, label) => {
    if (!window.confirm(`Delete enquiry ${label || ""}? This cannot be undone.`)) {
      return;
    }
    try {
      await enquiryAdminService.deleteEnquiry(id);
      toast.success("Enquiry deleted successfully.");
      fetchList();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete enquiry.");
    }
  };

  return (
    <AdminLayout title="Enquiry Management" unreadCountProp={data.unreadCount}>
      <div className="space-y-5">
        <div>
          <h2 className="font-heading text-2xl font-bold text-[#171717]">
            Enquiry Management
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            View, manage and respond to customer enquiries.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, name, company, email, phone..."
              className="h-10 w-full rounded-lg border border-[#E5E7EB] pl-9 pr-3 text-sm focus:border-[#980E16] focus:outline-none"
            />
          </div>

          <select
            value={readStatus}
            onChange={(e) => {
              setReadStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm focus:border-[#980E16] focus:outline-none"
          >
            <option value="">All Read Status</option>
            <option value="not_visited">Not Visited</option>
            <option value="visited">Visited</option>
          </select>

          <select
            value={enquiryStatus}
            onChange={(e) => {
              setEnquiryStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm focus:border-[#980E16] focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Completed">Completed</option>
            <option value="Closed">Closed</option>
          </select>

          <select
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#E5E7EB] bg-white px-3 text-sm focus:border-[#980E16] focus:outline-none"
          >
            <option value="">All Dates</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="h-10 cursor-pointer rounded-lg border border-[#E5E7EB] px-3 text-sm font-medium text-[#414854] hover:border-[#980E16] hover:text-[#980E16]"
          >
            Clear
          </button>

          <button
            type="button"
            onClick={fetchList}
            aria-label="Refresh enquiries"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#E5E7EB] text-[#414854] hover:border-[#980E16] hover:text-[#980E16]"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {/* Table / Cards */}
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-4">
          {loading ? (
            <Loader />
          ) : !data.items?.length ? (
            <p className="py-12 text-center text-sm text-[#6B7280]">
              No matching enquiries found.
            </p>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E5E7EB] text-xs font-semibold text-[#6B7280] uppercase">
                    <tr>
                      <th className="py-3 pr-3">ID</th>
                      <th className="py-3 pr-3">Customer</th>
                      <th className="py-3 pr-3">Company</th>
                      <th className="py-3 pr-3">Contact</th>
                      <th className="py-3 pr-3">Subject</th>
                      <th className="py-3 pr-3">Received</th>
                      <th className="py-3 pr-3">Read</th>
                      <th className="py-3 pr-3">Status</th>
                      <th className="py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {data.items.map((item) => {
                      const unread = item.readStatus === "not_visited";
                      return (
                        <tr
                          key={item._id}
                          className={unread ? "bg-[#FEF2F2]/40 font-semibold" : ""}
                        >
                          <td className="py-3 pr-3 whitespace-nowrap">
                            <Link
                              to={`/admin/enquiries/${item._id}`}
                              className="text-[#980E16] hover:underline"
                            >
                              {item.enquiryId}
                            </Link>
                          </td>
                          <td className="py-3 pr-3 text-[#171717]">
                            {item.fullName || item.name}
                          </td>
                          <td className="py-3 pr-3 text-[#414854]">
                            {item.companyName || "—"}
                          </td>
                          <td className="py-3 pr-3 text-xs text-[#414854]">
                            <div>{item.email}</div>
                            <div>{item.phone}</div>
                          </td>
                          <td className="py-3 pr-3 text-[#414854]">
                            {item.subject || "—"}
                          </td>
                          <td className="py-3 pr-3 whitespace-nowrap text-xs text-[#6B7280]">
                            {formatIST(item.createdAt)}
                          </td>
                          <td className="py-3 pr-3">
                            <span
                              className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                unread
                                  ? "bg-[#980E16] text-white"
                                  : "bg-[#E5E7EB] text-[#414854]"
                              }`}
                            >
                              {unread ? "Not Visited" : "Visited"}
                            </span>
                          </td>
                          <td className="py-3 pr-3">
                            <span className="inline-block whitespace-nowrap rounded-full bg-[#F5F6F8] px-2.5 py-0.5 text-xs font-medium text-[#414854]">
                              {item.enquiryStatus}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex items-center gap-1.5">
                              <Link
                                to={`/admin/enquiries/${item._id}`}
                                title="View Details"
                                className="rounded-md p-1.5 text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                              >
                                <Eye className="h-4 w-4" />
                              </Link>
                              <Link
                                to={`/admin/enquiries/${item._id}?action=reply`}
                                title="Reply"
                                className="rounded-md p-1.5 text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                              >
                                <Mail className="h-4 w-4" />
                              </Link>
                              <a
                                href={`tel:${String(item.phone).replace(/\s+/g, "")}`}
                                title="Call"
                                className="rounded-md p-1.5 text-[#414854] hover:bg-[#F5F6F8] hover:text-[#980E16]"
                              >
                                <Phone className="h-4 w-4" />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDelete(item._id, item.enquiryId)}
                                title="Delete Enquiry"
                                className="cursor-pointer rounded-md p-1.5 text-[#414854] hover:bg-[#FEF2F2] hover:text-[#980E16]"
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
              </div>

              {/* Mobile / Tablet Cards */}
              <div className="grid grid-cols-1 gap-3 lg:hidden">
                {data.items.map((item) => {
                  const unread = item.readStatus === "not_visited";
                  return (
                    <Link
                      key={item._id}
                      to={`/admin/enquiries/${item._id}`}
                      className={`block rounded-xl border p-4 ${
                        unread
                          ? "border-[#980E16]/40 bg-[#FEF2F2]/40"
                          : "border-[#E5E7EB] bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#980E16]">
                          {item.enquiryId}
                        </span>
                        <span className="rounded-full bg-[#F5F6F8] px-2.5 py-0.5 text-xs font-medium text-[#414854]">
                          {item.enquiryStatus}
                        </span>
                      </div>
                      <p className="mt-1 font-heading font-semibold text-[#171717]">
                        {item.fullName || item.name}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {item.email} &bull; {item.phone}
                      </p>
                      <p className="mt-1 text-sm text-[#414854]">
                        {item.subject || "—"}
                      </p>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-4 text-sm">
                <div className="flex items-center gap-2 text-[#6B7280]">
                  <span>Show</span>
                  <select
                    value={limit}
                    onChange={(e) => {
                      setLimit(Number(e.target.value));
                      setPage(1);
                    }}
                    className="rounded border border-[#E5E7EB] px-2 py-1 text-sm"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                  <span>of {data.pagination.total}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="cursor-pointer rounded border border-[#E5E7EB] px-3 py-1 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="text-[#414854]">
                    {page} / {data.pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="cursor-pointer rounded border border-[#E5E7EB] px-3 py-1 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

export default AdminEnquiries;
