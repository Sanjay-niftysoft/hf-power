import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import GlassCard from "../components/auth/GlassCard";
import AuthButton from "../components/auth/AuthButton";
import { forgotPasswordSchema } from "../utils/validation";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function ForgotPassword() {
  const navigate = useNavigate();
  const { prefillEmail, setPrefillEmail, setResetChallenge } = useAuth();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: prefillEmail || "" },
  });

  useEffect(() => {
    if (prefillEmail) setValue("email", prefillEmail);
  }, [prefillEmail, setValue]);

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const res = await authService.forgotPassword(values);
      setPrefillEmail(values.email);
      setResetChallenge({
        challengeId: res.challengeId,
        maskedEmail: res.maskedEmail,
      });
      toast.success(res.message);
      navigate("/admin/verify-reset-otp");
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Unable to send verification code."
      );
    }
  };

  return (
    <GlassCard>
      <div className="mb-7">
        <h1 className="font-heading text-[25px] font-semibold tracking-tight text-[#111111] sm:text-[28px]">
          Forgot Password?
        </h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#555555]">
          Enter your registered email address and we&apos;ll send you a
          verification code to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div>
          <input
            type="email"
            placeholder="Email Address"
            autoComplete="email"
            className="h-12 w-full border-b border-[#777777] bg-transparent text-[16px] text-[#111111] placeholder-[#555555] transition-colors duration-200 focus:border-b-2 focus:border-[#000000] focus:outline-none sm:text-[15px]"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-[#980E16]">
              {errors.email.message}
            </p>
          )}
        </div>

        {serverError && (
          <p className="text-center text-xs font-medium text-[#980E16]">
            {serverError}
          </p>
        )}

        <AuthButton loading={isSubmitting} loadingText="Sending OTP...">
          Send OTP
        </AuthButton>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/admin/login"
          className="text-[13px] text-[#333333] hover:underline"
        >
          Back to Login
        </Link>
      </div>
    </GlassCard>
  );
}

export default ForgotPassword;
