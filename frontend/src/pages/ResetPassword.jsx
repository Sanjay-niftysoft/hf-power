import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import GlassCard from "../components/auth/GlassCard";
import PasswordInput from "../components/auth/PasswordInput";
import PasswordStrength from "../components/auth/PasswordStrength";
import AuthButton from "../components/auth/AuthButton";
import { resetPasswordSchema } from "../utils/validation";
import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";

function ResetPassword() {
  const navigate = useNavigate();
  const {
    resetVerified,
    setResetVerified,
    setResetChallenge,
    setAutofillCredentials,
  } = useAuth();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  if (!resetVerified) {
    return <Navigate to="/admin/forgot-password" replace />;
  }

  const newPasswordValue = watch("newPassword");

  const onSubmit = async (values) => {
    setServerError("");
    try {
      const res = await authService.resetPassword(values);
      // Store only in volatile memory for immediate Login.jsx autofill
      setAutofillCredentials({
        email: res.email,
        password: values.newPassword,
      });
      setResetVerified(false);
      setResetChallenge(null);
      toast.success("Your password has been reset successfully.");
      navigate("/admin/login", { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message || "Unable to reset password."
      );
    }
  };

  return (
    <GlassCard>
      <div className="mb-6">
        <h1 className="font-heading text-[25px] font-semibold tracking-tight text-[#111111] sm:text-[28px]">
          Create New Password
        </h1>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#555555]">
          Your new password should be different from your previous password.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <PasswordInput
            label="New Password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />
          <PasswordStrength password={newPasswordValue} />
        </div>

        <PasswordInput
          label="Confirm Password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {serverError && (
          <p className="text-center text-xs font-medium text-[#980E16]">
            {serverError}
          </p>
        )}

        <div className="pt-1">
          <AuthButton loading={isSubmitting} loadingText="Resetting...">
            Reset Password
          </AuthButton>
        </div>
      </form>
    </GlassCard>
  );
}

export default ResetPassword;
