import { Loader2 } from "lucide-react";

function AuthButton({
  children,
  loading = false,
  loadingText = "Please wait...",
  disabled = false,
  type = "submit",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#000000] text-base font-medium text-white transition-all duration-200 hover:scale-[1.01] hover:bg-[#222222] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export default AuthButton;
