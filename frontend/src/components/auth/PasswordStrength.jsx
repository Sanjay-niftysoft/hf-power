function PasswordStrength({ password = "" }) {
  if (!password) return null;

  let score = 0;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 16) score += 1;

  const labels = ["Weak", "Fair", "Good", "Strong"];
  const colors = [
    "bg-[#980E16]",
    "bg-[#666666]",
    "bg-[#333333]",
    "bg-[#000000]",
  ];
  const idx = Math.max(0, Math.min(score - 1, 3));

  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((step) => (
          <div
            key={step}
            className={`h-1 flex-1 rounded-full transition-colors ${
              step <= idx ? colors[idx] : "bg-black/15"
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-[11px] font-medium text-[#333333]">
        Strength: {labels[idx]}
      </p>
    </div>
  );
}

export default PasswordStrength;
