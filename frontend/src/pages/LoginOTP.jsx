import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import GlassCard from "../components/auth/GlassCard";
import OTPInput from "../components/auth/OTPInput";
import AuthButton from "../components/auth/AuthButton";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function LoginOTP() {
  const navigate = useNavigate();
  const { loginChallenge, setLoginChallenge, setAdmin } = useAuth();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  if (!loginChallenge?.challengeId) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      const res = await authService.verifyLoginOTP({
        challengeId: loginChallenge.challengeId,
        otp,
      });
      setAdmin(res.admin);
      setLoginChallenge(null);
      toast.success("Logged in successfully.");
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setError("");
    try {
      const res = await authService.resendLoginOTP({
        challengeId: loginChallenge.challengeId,
      });
      setLoginChallenge({
        challengeId: res.challengeId,
        maskedEmail: res.maskedEmail,
      });
      setOtp("");
      setCountdown(60);
      toast.success("A new verification code has been sent.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to resend code.");
    }
  };

  const formattedTimer = `00:${String(countdown).padStart(2, "0")}`;

  return (
    <GlassCard>
      <div className="mb-6">
        <h1 className="font-heading text-[25px] font-semibold tracking-tight text-[#111111] sm:text-[28px]">
          Verify Your Email
        </h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#555555]">
          Enter the 6-digit verification code sent to{" "}
          <span className="font-medium text-[#111111]">
            {loginChallenge.maskedEmail}
          </span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <OTPInput value={otp} onChange={setOtp} disabled={isSubmitting} />

        {error && (
          <p className="text-center text-xs font-medium text-[#980E16]">
            {error}
          </p>
        )}

        <AuthButton loading={isSubmitting} loadingText="Verifying...">
          Verify &amp; Login
        </AuthButton>
      </form>

      <div className="mt-6 space-y-2 text-center text-[13px] text-[#333333]">
        <p>
          Didn&apos;t receive the code?{" "}
          {countdown > 0 ? (
            <span className="font-medium text-[#555555]">
              Resend OTP in {formattedTimer}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="cursor-pointer font-semibold text-[#111111] underline"
            >
              Resend OTP
            </button>
          )}
        </p>
        <div>
          <Link
            to="/admin/login"
            className="inline-block text-[#333333] hover:underline"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </GlassCard>
  );
}

export default LoginOTP;
