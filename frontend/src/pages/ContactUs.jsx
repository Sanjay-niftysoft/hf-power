import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import Container from "../components/common/Container";
import TurnstileCaptcha from "../components/common/TurnstileCaptcha";
import { submitEnquiry } from "../services/enquiryService";

const INITIAL_FORM = {
  fullName: "",
  companyName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function ContactUs() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [websiteUrl, setWebsiteUrl] = useState("");

  const handleCaptchaVerify = useCallback((token) => {
    setTurnstileToken(token);
  }, []);

  const handleCaptchaExpire = useCallback(() => {
    setTurnstileToken("");
  }, []);

  const handleCaptchaError = useCallback(() => {
    setTurnstileToken("");
  }, []);

  useEffect(() => {
    document.title =
      "Contact Us | HF Power Technologies – Industrial Induction Heating";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Contact HF Power Technologies in Chennai for industrial induction heating solutions, power supply units, and application-specific engineering support."
      );
    }
  }, []);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!form.companyName.trim())
      next.companyName = "Company name is required.";
    if (!form.email.trim()) {
      next.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = "Enter a valid email address.";
    }
    if (!form.phone.trim()) {
      next.phone = "Phone number is required.";
    } else if (!/^[+\d\s()-]{7,20}$/.test(form.phone)) {
      next.phone = "Enter a valid phone number.";
    }
    if (!form.subject.trim()) next.subject = "Subject is required.";
    if (!form.message.trim()) next.message = "Message is required.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting || !validate()) return;
    if (!turnstileToken) {
      toast.error("Please complete the security verification.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await submitEnquiry({
        ...form,
        applicationType: form.subject,
        turnstileToken,
        website_url: websiteUrl,
      });
      toast.success(
        res.message ||
          "Thank you for contacting us. Our team will get back to you shortly."
      );
      setForm({
        fullName: "",
        companyName: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });
      setErrors({});
      setTurnstileToken("");
      setCaptchaResetKey((k) => k + 1);
    } catch (err) {
      const status = err.response?.status;
      const msg =
        status === 429
          ? "Too many requests. Please try again later."
          : err.response?.data?.message ||
            "Unable to submit your enquiry. Please try again.";
      toast.error(msg);
      setTurnstileToken("");
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Compact Hero Section (hidden on mobile <768px) */}
      <section
        className="relative hidden h-[150px] w-full items-center overflow-hidden md:flex md:h-[180px] lg:h-[200px]"
        style={{
          background:
            "radial-gradient(circle at center, #F5F6F8 0%, #E5E7EB 55%, #D1D5DB 100%)",
        }}
      >
        <Container className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-5xl text-center"
          >
            <h1
              className="font-heading font-bold leading-tight tracking-[-0.02em] text-black"
              style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
            >
              Contact <span className="text-[#980E16]">Us</span>
            </h1>
            <div className="mx-auto mt-2.5 h-[2px] w-10 bg-[#980E16]" />
          </motion.div>
        </Container>
      </section>

      {/* 2. Contact Information & Enquiry Form */}
      <section className="bg-white pt-6 pb-8 md:py-20">
        <Container>
          <div className="grid grid-cols-1 items-start gap-10 md:gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Side: Contact Information (48% -> 6 cols) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="order-2 md:order-1 lg:col-span-6"
            >
              <div className="mb-3 flex items-center gap-3">
                <span
                  className="inline-block h-[2px] w-7 bg-[#6B7280]"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold tracking-[0.14em] text-black uppercase">
                  GET IN TOUCH
                </span>
              </div>

              <h2
                className="font-heading font-bold leading-[1.12] tracking-[-0.02em] text-[#20242A]"
                style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
              >
                Let&apos;s Discuss Your
                <br />
                Industrial Heating
                <br />
                Requirements.
              </h2>

              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-black md:text-[17px]">
                Connect with our team to discuss induction heating solutions,
                technical requirements, product enquiries and
                application-specific engineering support.
              </p>

              <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#E5E5E5] pt-8 sm:grid-cols-2">
                <div>
                  <h3 className="font-heading text-sm font-semibold tracking-wide text-[#20242A] uppercase">
                    Call Us
                  </h3>
                  <div className="mt-2.5 space-y-1.5 text-[15px] text-black">
                    <a
                      href="tel:+918667423855"
                      className="block transition-colors hover:text-[#20242A]"
                    >
                      +91 86674 23855
                    </a>
                    <a
                      href="tel:+919380645508"
                      className="block transition-colors hover:text-[#20242A]"
                    >
                      +91 93806 45508
                    </a>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading text-sm font-semibold tracking-wide text-[#20242A] uppercase">
                    Our Location
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-black">
                    No. 33/26, Thiruneermalai Road,
                    <br />
                    Nagalkeni, Chennai – 600044,
                    <br />
                    Tamil Nadu, India.
                  </p>
                </div>

                <div>
                  <h3 className="font-heading text-sm font-semibold tracking-wide text-[#20242A] uppercase">
                    Email Us
                  </h3>
                  <a
                    href="mailto:sales@hfpowertech.com"
                    className="mt-2.5 inline-block text-[15px] text-black transition-colors hover:text-[#20242A]"
                  >
                    sales@hfpowertech.com
                  </a>
                </div>
              </div>
            </motion.div>

            {/* Right Side: Enquiry Form (52% -> 6 cols) */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="order-1 rounded-[10px] bg-white p-0 md:order-2 md:rounded-[12px] md:bg-[#F3F4F6] md:p-10 lg:col-span-6 lg:p-12"
            >
              <h2 className="font-heading text-[26px] font-bold text-[#20242A]">
                <span className="md:hidden">Get in Touch</span>
                <span className="hidden md:inline">Send Us an Enquiry</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-black md:text-[15px]">
                Tell us about your requirements, and our team will get in touch
                with you.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-fullName"
                      className="block text-xs font-semibold tracking-wider text-[#20242A] uppercase"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-fullName"
                      name="fullName"
                      type="text"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="mt-1.5 w-full border-b border-[#D1D5DB] bg-transparent py-2 text-sm text-[#20242A] placeholder:text-[#6B7280]/70 focus:border-[#414854] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-[#980E16]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-companyName"
                      className="block text-xs font-semibold tracking-wider text-[#20242A] uppercase"
                    >
                      Company Name *
                    </label>
                    <input
                      id="contact-companyName"
                      name="companyName"
                      type="text"
                      value={form.companyName}
                      onChange={handleChange}
                      placeholder="Your company"
                      className="mt-1.5 w-full border-b border-[#D1D5DB] bg-transparent py-2 text-sm text-[#20242A] placeholder:text-[#6B7280]/70 focus:border-[#414854] focus:outline-none"
                    />
                    {errors.companyName && (
                      <p className="mt-1 text-xs text-[#980E16]">
                        {errors.companyName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold tracking-wider text-[#20242A] uppercase"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="name@company.com"
                      className="mt-1.5 w-full border-b border-[#D1D5DB] bg-transparent py-2 text-sm text-[#20242A] placeholder:text-[#6B7280]/70 focus:border-[#414854] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#980E16]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold tracking-wider text-[#20242A] uppercase"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full border-b border-[#D1D5DB] bg-transparent py-2 text-sm text-[#20242A] placeholder:text-[#6B7280]/70 focus:border-[#414854] focus:outline-none"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#980E16]">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold tracking-wider text-[#20242A] uppercase"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Induction heating enquiry"
                    className="mt-1.5 w-full border-b border-[#D1D5DB] bg-transparent py-2 text-sm text-[#20242A] placeholder:text-[#6B7280]/70 focus:border-[#414854] focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-[#980E16]">
                      {errors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold tracking-wider text-[#20242A] uppercase"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Describe your component, material, target temperature, or production requirements..."
                    className="mt-1.5 w-full resize-none border-b border-[#D1D5DB] bg-transparent py-2 text-sm text-[#20242A] placeholder:text-[#6B7280]/70 focus:border-[#414854] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-[#980E16]">
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Honeypot field */}
                <input
                  type="text"
                  name="website_url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div>
                  <TurnstileCaptcha
                    onVerify={handleCaptchaVerify}
                    onExpire={handleCaptchaExpire}
                    onError={handleCaptchaError}
                    resetKey={captchaResetKey}
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || !turnstileToken}
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#980E16] px-7 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#780B12] disabled:cursor-not-allowed disabled:opacity-60 md:min-h-[46px] md:w-auto md:rounded-[4px]"
                  >
                    {isSubmitting && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>{isSubmitting ? "Sending..." : "Send Enquiry"}</span>
                    {!isSubmitting && <ArrowUpRight className="h-4 w-4" />}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* 3. Google Map Section */}
      <section className="bg-white pb-16 md:pb-20">
        <Container>
          <div className="h-[280px] w-full overflow-hidden rounded-[8px] border border-[#E5E5E5] md:h-[380px] lg:h-[420px]">
            <iframe
              title="HF Power Technologies Location Map"
              src="https://www.google.com/maps?q=HF+Power+Technologies,+No.33/26,+Thiruneermalai+Road,+Nagalkeni,+Chennai+600044&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
              allowFullScreen
            />
          </div>
        </Container>
      </section>
    </>
  );
}

export default ContactUs;
