import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Mail, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import InductionCoilIllustration from "../components/auth/InductionCoilIllustration";
import { loginSchema } from "../utils/validation";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const {
    setLoginChallenge,
    setPrefillEmail,
    autofillCredentials,
    clearAutofillCredentials,
  } = useAuth();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Volatile in-memory autofill after password reset
  useEffect(() => {
    if (autofillCredentials) {
      setValue("email", autofillCredentials.email);
      setValue("password", autofillCredentials.password);
      clearAutofillCredentials();
    }
    return () => {
      setValue("password", "");
    };
  }, [autofillCredentials, clearAutofillCredentials, setValue]);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const res = await authService.login(values);
      setValue("password", "");
      setLoginChallenge({
        challengeId: res.challengeId,
        maskedEmail: res.maskedEmail,
      });
      toast.success("Verification code sent to your email.");
      navigate("/admin/verify-login-otp");
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Invalid email or password."
      );
    }
  };

  const handleForgotPassword = () => {
    const currentEmail = getValues("email")?.trim();
    if (currentEmail) setPrefillEmail(currentEmail);
    setValue("password", "");
    navigate("/admin/forgot-password");
  };

  return (
    /* Main Floating Landscape Card */
    <div
      className="relative w-full max-w-[960px] overflow-hidden rounded-[24px] bg-white md:rounded-[28px]"
      style={{
        boxShadow:
          "0 10px 35px rgba(0, 0, 0, 0.08), 0 4px 12px rgba(0, 0, 0, 0.04)",
      }}
    >
      <div className="relative grid min-h-[460px] grid-cols-1 md:min-h-[500px] md:grid-cols-12">
          {/* Right Diagonal Maroon Panel (Desktop / Tablet >= 768px) */}
          <div
            className="pointer-events-none absolute inset-0 hidden md:block"
            style={{
              clipPath: "polygon(46% 0%, 100% 0%, 100% 100%, 58% 100%)",
              background:
                "linear-gradient(135deg, #78051B 0%, #650519 45%, #450514 100%)",
            }}
          >
            {/* Transparent Induction Coil CAD Illustration */}
            <InductionCoilIllustration className="pointer-events-none absolute right-[-2%] bottom-[-4%] w-[64%] max-w-[660px] opacity-95" />
          </div>

          {/* LEFT: White Login Form Section */}
          <div className="relative z-10 flex flex-col justify-center px-6 py-8 sm:px-9 md:col-span-6 md:py-9 md:pl-[9%] md:pr-[14%]">
            <div className="w-full max-w-[330px]">
              {/* Company Logo */}
              <div className="mb-6">
                <img
                  src="/demo/hf-power/logo/HFpowerlogo.png"
                  alt="HF Power Technologies"
                  className="h-10 w-auto object-contain sm:h-11"
                />
              </div>

              {/* Heading + Maroon Underline */}
              <div className="mb-6">
                <h1 className="font-heading text-[26px] font-bold leading-tight tracking-tight text-[#111827] sm:text-[30px]">
                  Sign in
                </h1>
                <div className="mt-2 h-[3px] w-10 rounded-full bg-[#980E16]" />
              </div>

              {/* Login Form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-4.5"
              >
                {/* Email Address */}
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-[14px] font-semibold text-[#111827]"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <input
                      id="login-email"
                      type="email"
                      placeholder="Enter your email"
                      autoComplete="username"
                      className="h-11 w-full border-b border-[#CBD5E1] bg-transparent pr-9 text-[15px] text-[#111827] placeholder-[#94A3B8] transition-colors duration-200 focus:border-[#980E16] focus:outline-none"
                      {...register("email")}
                    />
                    <Mail
                      size={18}
                      strokeWidth={1.75}
                      className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 text-[#475569]"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-[#980E16]">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-[14px] font-semibold text-[#111827]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      autoComplete="current-password"
                      className="h-11 w-full border-b border-[#CBD5E1] bg-transparent pr-10 text-[15px] text-[#111827] placeholder-[#64748B] transition-colors duration-200 focus:border-[#980E16] focus:outline-none"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute top-1/2 right-0.5 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#475569] transition-colors hover:text-[#111827] focus:outline-none"
                    >
                      {showPassword ? (
                        <EyeOff size={18} strokeWidth={1.75} />
                      ) : (
                        <Eye size={18} strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs font-medium text-[#980E16]">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Remember me + Forgot password */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#111827] select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 cursor-pointer rounded border-[#CBD5E1] accent-[#980E16]"
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="cursor-pointer text-[14px] font-medium text-[#7D0B12] transition-colors hover:text-[#980E16] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                {/* Server Error */}
                {serverError && (
                  <p className="rounded-lg bg-[#FFF3F4] px-3.5 py-2.5 text-center text-xs font-medium text-[#980E16]">
                    {serverError}
                  </p>
                )}

                {/* Sign in Pill Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group flex h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#980E16] px-6 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(152,14,22,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#7D0B12] hover:shadow-[0_10px_24px_rgba(125,11,18,0.28)] disabled:cursor-not-allowed disabled:opacity-75 disabled:hover:translate-y-0"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={19} className="animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign in</span>
                        <ArrowRight
                          size={19}
                          strokeWidth={2}
                          className="transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* RIGHT: Welcome Content inside Maroon Area (Desktop / Tablet >= 768px) */}
          <div className="relative z-10 hidden flex-col justify-center pb-12 pl-[14%] pr-[8%] md:col-span-6 md:flex">
            <div className="max-w-[380px]">
              <p className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-white/90 uppercase sm:text-[12px]">
                HF POWER ADMIN
              </p>
              <h2 className="font-heading text-[32px] font-bold leading-[1.12] tracking-tight text-white lg:text-[38px]">
                Welcome back.
              </h2>
              <p className="mt-3 max-w-[320px] text-[14px] leading-relaxed text-white/85 lg:text-[15px]">
                Sign in to manage your website content and enquiries.
              </p>
            </div>
          </div>
        </div>
      </div>
  );
}

export default Login;
