import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const PasswordInput = forwardRef(function PasswordInput(
  { label = "Password", error, autoComplete = "current-password", ...props },
  ref
) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="w-full">
      <div className="relative">
        <input
          ref={ref}
          type={visible ? "text" : "password"}
          placeholder={label}
          autoComplete={autoComplete}
          className="h-12 w-full border-b border-[#777777] bg-transparent pr-9 text-[15px] text-[#111111] placeholder-[#555555] transition-colors duration-200 focus:border-b-2 focus:border-[#000000] focus:outline-none sm:text-[15px]"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer p-1.5 text-[#555555] transition-colors hover:text-[#111111]"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-[#980E16]">{error}</p>}
    </div>
  );
});

export default PasswordInput;
