import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Copy,
  Mail,
  NotebookPen,
  Phone,
  RefreshCw,
  Send,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import AdminLayout from "../components/admin/AdminLayout";
import Loader from "../components/common/Loader";
import {
  enquiryAdminService,
  formatIST,
} from "../services/enquiryAdminService";

const STATUS_OPTIONS = ["New", "In Progress", "Follow-up", "Completed", "Closed"];
const CALL_OUTCOMES = [
  "Connected",
  "No Answer",
  "Busy",
  "Call Back Later",
  "Invalid Number",
];

function AdminEnquiryDetails() {
  const { id } = useParams();
  const [enquiry, setEnquiry] = useState(null);
  const [testMode, setTestMode] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [loading, setLoading] = useState(true);

  // Reply modal
  const [replyOpen, setReplyOpen] = useState(false);
  const [replySubject, setReplySubject] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  // Call outcome
  const [callOutcome, setCallOutcome] = useState("Connected");
  const [callNotes, setCallNotes] = useState("");
  const [savingCall, setSavingCall] = useState(false);

  // Notes
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  // Follow-up
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpReason, setFollowUpReason] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await enquiryAdminService.getById(id);
      setEnquiry(res.enquiry);
      setTestMode(Boolean(res.testMode));
      setTestEmail(res.testEmail || "");
      setReplySubject(
        `Re: ${res.enquiry.subject || res.enquiry.enquiryId} | HF Power Technologies`
      );
      setReplyMessage(
        `Hello ${res.enquiry.fullName || res.enquiry.name},\n\nThank you for contacting HF Power Technologies.\n\n\nBest regards,\nHF Power Technologies`
      );
      if (res.enquiry.followUp?.date) {
        setFollowUpDate(new Date(res.enquiry.followUp.date).toISOString().slice(0, 16));
      }
      setFollowUpReason(res.enquiry.followUp?.reason || "");
    } catch {
      toast.error("Failed to load enquiry details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied.`);
  };

  const handleToggleRead = async () => {
    const next = enquiry.readStatus === "visited" ? "not_visited" : "visited";
    const res = await enquiryAdminService.updateReadStatus(id, next);
    setEnquiry(res.enquiry);
    toast.success(`Marked as ${next === "visited" ? "Visited" : "Not Visited"}.`);
  };

  const handleStatusChange = async (nextStatus) => {
    const res = await enquiryAdminService.updateStatus(id, nextStatus);
    setEnquiry(res.enquiry);
    toast.success(`Status updated to ${nextStatus}.`);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (sendingReply || !replyMessage.trim()) return;
    setSendingReply(true);
    try {
      const res = await enquiryAdminService.reply(id, {
        subject: replySubject,
        message: replyMessage,
      });
      setEnquiry(res.enquiry);
      setReplyOpen(false);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reply.");
    } finally {
      setSendingReply(false);
    }
  };

  const handleSaveCall = async (e) => {
    e.preventDefault();
    setSavingCall(true);
    try {
      const res = await enquiryAdminService.addCall(id, {
        outcome: callOutcome,
        notes: callNotes,
      });
      setEnquiry(res.enquiry);
      setCallNotes("");
      toast.success("Call outcome recorded.");
    } finally {
      setSavingCall(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSavingNote(true);
    try {
      const res = await enquiryAdminService.addNote(id, noteText);
      setEnquiry(res.enquiry);
      setNoteText("");
      toast.success("Internal note added.");
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Delete this internal note?")) return;
    const res = await enquiryAdminService.deleteNote(id, noteId);
    setEnquiry(res.enquiry);
    toast.success("Note deleted.");
  };

  const handleSaveFollowUp = async (e) => {
    e.preventDefault();
    const res = await enquiryAdminService.updateFollowUp(id, {
      date: followUpDate || null,
      reason: followUpReason,
      completed: false,
    });
    setEnquiry(res.enquiry);
    toast.success("Follow-up scheduled.");
  };

  const handleRetryNotification = async () => {
    try {
      const res = await enquiryAdminService.retryNotification(id);
      setEnquiry(res.enquiry);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Retry failed.");
    }
  };

  if (loading || !enquiry) {
    return (
      <AdminLayout title="Enquiry Details">
        <Loader />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={enquiry.enquiryId}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/admin/enquiries"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#414854] hover:text-[#980E16]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Enquiries</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleRead}
              className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#980E16]"
            >
              Mark as {enquiry.readStatus === "visited" ? "Not Visited" : "Visited"}
            </button>
            <select
              value={enquiry.enquiryStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] focus:border-[#980E16] focus:outline-none"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Left Column */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
                <div>
                  <span className="text-xs font-bold text-[#980E16]">
                    {enquiry.enquiryId}
                  </span>
                  <h2 className="mt-1 font-heading text-2xl font-bold text-[#171717]">
                    {enquiry.fullName || enquiry.name}
                  </h2>
                  <p className="text-sm text-[#6B7280]">
                    {enquiry.companyName || "Individual Customer"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Reply by Email</span>
                  </button>
                  <a
                    href={`tel:${String(enquiry.phone).replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#414854] px-4 py-2 text-sm font-semibold text-[#414854] hover:border-[#980E16] hover:text-[#980E16]"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call</span>
                  </a>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg bg-[#F5F6F8] p-3">
                  <div>
                    <p className="text-xs text-[#6B7280]">Email</p>
                    <p className="font-medium text-[#171717] break-all">
                      {enquiry.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(enquiry.email, "Email")}
                    className="cursor-pointer p-1.5 text-[#6B7280] hover:text-[#980E16]"
                    aria-label="Copy email"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-[#F5F6F8] p-3">
                  <div>
                    <p className="text-xs text-[#6B7280]">Phone</p>
                    <p className="font-medium text-[#171717]">{enquiry.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(enquiry.phone, "Phone")}
                    className="cursor-pointer p-1.5 text-[#6B7280] hover:text-[#980E16]"
                    aria-label="Copy phone"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                  Subject
                </p>
                <p className="mt-1 font-medium text-[#171717]">
                  {enquiry.subject || "—"}
                </p>
              </div>

              <div className="mt-4 rounded-xl bg-[#F5F6F8] p-4">
                <p className="text-xs font-semibold tracking-wider text-[#6B7280] uppercase">
                  Message
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#171717]">
                  {enquiry.message}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
                <span>Received: {formatIST(enquiry.createdAt)}</span>
                <span>
                  Email Notification:{" "}
                  <strong
                    className={
                      enquiry.emailNotificationStatus === "Failed"
                        ? "text-[#980E16]"
                        : "text-[#171717]"
                    }
                  >
                    {enquiry.emailNotificationStatus}
                  </strong>
                  {enquiry.emailNotificationStatus === "Failed" && (
                    <button
                      type="button"
                      onClick={handleRetryNotification}
                      className="ml-2 inline-flex cursor-pointer items-center gap-1 font-semibold text-[#980E16] underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Retry
                    </button>
                  )}
                </span>
              </div>
            </div>

            {/* Reply History */}
            {enquiry.replies?.length > 0 && (
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <h3 className="mb-4 font-heading text-base font-bold text-[#171717]">
                  Reply History ({enquiry.replies.length})
                </h3>
                <div className="space-y-3">
                  {enquiry.replies.map((r, i) => (
                    <div
                      key={r._id || i}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F5F6F8] p-4 text-sm"
                    >
                      <div className="flex flex-wrap justify-between gap-2 text-xs text-[#6B7280]">
                        <span>
                          <strong>{r.adminName}</strong> &rarr;{" "}
                          {r.actualRecipient}
                          {r.testMode && (
                            <span className="ml-2 rounded bg-[#FEF2F2] px-1.5 py-0.5 text-[10px] font-bold text-[#980E16]">
                              TEST MODE
                            </span>
                          )}
                        </span>
                        <span>{formatIST(r.createdAt)}</span>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-[#171717]">
                        {r.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Internal Notes */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
              <h3 className="mb-4 flex items-center gap-2 font-heading text-base font-bold text-[#171717]">
                <NotebookPen className="h-4 w-4 text-[#980E16]" />
                <span>Internal Notes ({enquiry.internalNotes?.length || 0})</span>
              </h3>

              <form onSubmit={handleAddNote} className="mb-4 flex gap-2">
                <input
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add an internal note (visible only to admins)..."
                  className="h-10 flex-1 rounded-lg border border-[#E5E7EB] px-3 text-sm focus:border-[#980E16] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={savingNote}
                  className="cursor-pointer rounded-lg bg-[#171717] px-4 text-sm font-semibold text-white hover:bg-[#980E16]"
                >
                  Add
                </button>
              </form>

              <div className="space-y-2.5">
                {enquiry.internalNotes?.map((note) => (
                  <div
                    key={note._id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-[#E5E7EB] p-3 text-sm"
                  >
                    <div>
                      <p className="text-[#171717]">{note.text}</p>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        {note.adminName} &bull; {formatIST(note.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note._id)}
                      className="cursor-pointer p-1 text-[#6B7280] hover:text-[#980E16]"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar Column */}
          <div className="space-y-6 lg:col-span-4">
            {/* Call Outcome Logger */}
            <form
              onSubmit={handleSaveCall}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-3"
            >
              <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-[#171717]">
                <Phone className="h-4 w-4 text-[#980E16]" />
                <span>Record Call Outcome</span>
              </h3>
              <select
                value={callOutcome}
                onChange={(e) => setCallOutcome(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-sm"
              >
                {CALL_OUTCOMES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                value={callNotes}
                onChange={(e) => setCallNotes(e.target.value)}
                placeholder="Call notes (optional)"
                className="w-full rounded-lg border border-[#E5E7EB] p-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={savingCall}
                className="w-full cursor-pointer rounded-lg bg-[#414854] py-2 text-xs font-semibold text-white hover:bg-[#980E16]"
              >
                Save Call Log
              </button>
            </form>

            {/* Follow-up Scheduler */}
            <form
              onSubmit={handleSaveFollowUp}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-5 space-y-3"
            >
              <h3 className="flex items-center gap-2 font-heading text-sm font-bold text-[#171717]">
                <CalendarClock className="h-4 w-4 text-[#980E16]" />
                <span>Schedule Follow-up</span>
              </h3>
              <input
                type="datetime-local"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="h-9 w-full rounded-lg border border-[#E5E7EB] px-2.5 text-sm"
              />
              <input
                type="text"
                value={followUpReason}
                onChange={(e) => setFollowUpReason(e.target.value)}
                placeholder="Reason for follow-up"
                className="h-9 w-full rounded-lg border border-[#E5E7EB] px-2.5 text-sm"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-[#980E16] py-2 text-xs font-semibold text-white hover:bg-[#780B12]"
              >
                Save Follow-up
              </button>
            </form>

            {/* Activity Timeline */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
              <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-bold text-[#171717]">
                <CheckCircle2 className="h-4 w-4 text-[#980E16]" />
                <span>Activity Timeline</span>
              </h3>
              <ul className="space-y-3 border-l border-[#E5E7EB] pl-3.5 text-xs">
                {enquiry.activityHistory
                  ?.slice()
                  .reverse()
                  .map((act, idx) => (
                    <li key={idx} className="relative">
                      <span className="absolute -left-[19px] top-1 h-2 w-2 rounded-full bg-[#980E16]" />
                      <p className="font-semibold text-[#171717]">
                        {act.action}
                      </p>
                      {act.details && (
                        <p className="text-[#414854]">{act.details}</p>
                      )}
                      <p className="text-[#6B7280]">
                        {act.actor} &bull; {formatIST(act.at)}
                      </p>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Reply Email Modal */}
      {replyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-[#171717]">
                Reply by Email
              </h3>
              <button
                type="button"
                onClick={() => setReplyOpen(false)}
                className="cursor-pointer rounded p-1 text-[#6B7280] hover:text-[#171717]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {testMode && (
              <div className="mb-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#980E16]">
                TEST MODE ACTIVE: Reply will be sent to {testEmail} instead of{" "}
                {enquiry.email}.
              </div>
            )}

            <form onSubmit={handleSendReply} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  To
                </label>
                <input
                  type="text"
                  readOnly
                  value={enquiry.email}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#F5F6F8] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Subject
                </label>
                <input
                  type="text"
                  value={replySubject}
                  onChange={(e) => setReplySubject(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E5E7EB] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6B7280]">
                  Message
                </label>
                <textarea
                  rows={6}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E5E7EB] p-3 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReplyOpen(false)}
                  className="cursor-pointer rounded-lg border border-[#E5E7EB] px-4 py-2 text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#980E16] px-4 py-2 text-sm font-semibold text-white hover:bg-[#780B12] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{sendingReply ? "Sending..." : "Send Reply"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminEnquiryDetails;
