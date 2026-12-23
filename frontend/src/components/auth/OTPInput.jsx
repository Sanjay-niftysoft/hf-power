import { useRef } from "react";

function OTPInput({ value = "", onChange, disabled = false }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const focusIndex = (idx) => {
    const el = inputsRef.current[idx];
    if (el) el.focus();
  };

  const handleChange = (idx, e) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (!raw) {
      const next = digits.slice();
      next[idx] = "";
      onChange(next.join(""));
      return;
    }

    // Handle multi-digit autofill or paste into single input
    if (raw.length > 1) {
      const pasted = raw.slice(0, 6).split("");
      const next = Array.from({ length: 6 }, (_, i) => pasted[i] || digits[i] || "");
      onChange(next.join(""));
      focusIndex(Math.min(pasted.length, 5));
      return;
    }

    const next = digits.slice();
    next[idx] = raw;
    onChange(next.join(""));
    if (idx < 5) focusIndex(idx + 1);
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === "Backspace") {
      if (!digits[idx] && idx > 0) {
        e.preventDefault();
        const next = digits.slice();
        next[idx - 1] = "";
        onChange(next.join(""));
        focusIndex(idx - 1);
      }
    } else if (e.key === "ArrowLeft" && idx > 0) {
      e.preventDefault();
      focusIndex(idx - 1);
    } else if (e.key === "ArrowRight" && idx < 5) {
      e.preventDefault();
      focusIndex(idx + 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    onChange(pasted);
    focusIndex(Math.min(pasted.length - 1, 5));
  };

  return (
    <div
      className="flex items-center justify-between gap-1.5 sm:gap-2.5"
      onPaste={handlePaste}
    >
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputsRef.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={idx === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(idx, e)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          aria-label={`OTP digit ${idx + 1}`}
          className="h-[48px] w-[40px] rounded-[10px] border border-[#777777] bg-white/30 text-center text-[20px] font-semibold text-[#111111] transition-colors duration-200 focus:border-2 focus:border-[#000000] focus:outline-none disabled:opacity-50 sm:h-[52px] sm:w-[44px] sm:text-[22px]"
        />
      ))}
    </div>
  );
}

export default OTPInput;
