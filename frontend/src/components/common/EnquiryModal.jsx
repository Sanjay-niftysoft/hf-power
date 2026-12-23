import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { submitEnquiry } from "../../services/enquiryService";
import Button from "./Button";

const INITIAL_FORM = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  applicationType: "Heat Treatment",
  message: "",
};

function EnquiryModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = "Full name is required.";
    if (!form.companyName.trim())
      nextErrors.companyName = "Company name is required.";
    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.phone.trim()) nextErrors.phone = "Phone number is required.";
    if (!form.message.trim()) nextErrors.message = "Message is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    submitEnquiry(form);
    onClose();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#414854]/75"
          />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[4px] border border-[#E5E5E5] bg-white p-6 md:p-8"
          >
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-[#414854] uppercase">
                  ENGINEERING ENQUIRY
                </p>
                <h2
                  id="enquiry-modal-title"
                  className="mt-1 text-2xl font-bold text-[#20242A]"
                >
                  Talk to an Engineer
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close enquiry modal"
                className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#E5E5E5] text-[#20242A] transition-colors hover:bg-[#414854] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-1.5 block text-sm font-medium text-[#20242A]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={form.fullName}
                    onChange={handleChange}
                    className="w-full rounded-[2px] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#20242A] focus:border-[#414854] focus:outline-none"
                    placeholder="Rajesh Kumar"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="companyName"
                    className="mb-1.5 block text-sm font-medium text-[#20242A]"
                  >
                    Company Name *
                  </label>
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    value={form.companyName}
                    onChange={handleChange}
                    className="w-full rounded-[2px] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#20242A] focus:border-[#414854] focus:outline-none"
                    placeholder="Acme Forgings Pvt. Ltd."
                  />
                  {errors.companyName && (
                    <p className="mt-1 text-xs text-red-600">
                      {errors.companyName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-sm font-medium text-[#20242A]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full rounded-[2px] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#20242A] focus:border-[#414854] focus:outline-none"
                    placeholder="name@company.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-sm font-medium text-[#20242A]"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    className="w-full rounded-[2px] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#20242A] focus:border-[#414854] focus:outline-none"
                    placeholder="+91 98765 43210"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="applicationType"
                  className="mb-1.5 block text-sm font-medium text-[#20242A]"
                >
                  Application Type
                </label>
                <select
                  id="applicationType"
                  name="applicationType"
                  value={form.applicationType}
                  onChange={handleChange}
                  className="w-full rounded-[2px] border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-sm text-[#20242A] focus:border-[#414854] focus:outline-none"
                >
                  <option value="Heat Treatment">Heat Treatment</option>
                  <option value="Forging">Forging</option>
                  <option value="Melting">Melting</option>
                  <option value="Induction Power Supply">
                    Induction Power Supply
                  </option>
                  <option value="Custom Solution">Custom Solution</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-1.5 block text-sm font-medium text-[#20242A]"
                >
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  className="w-full rounded-[2px] border border-[#E5E5E5] px-3.5 py-2.5 text-sm text-[#20242A] focus:border-[#414854] focus:outline-none"
                  placeholder="Describe your part dimensions, material, target temperature, or production rate..."
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#20242A]">
                  Opens your email client to send directly to sales@hfpowertech.com.
                </p>
                <Button type="submit" variant="primary" className="w-full sm:w-auto">
                  Submit Enquiry
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default EnquiryModal;
