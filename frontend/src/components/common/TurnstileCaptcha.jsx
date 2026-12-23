import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateCode(length = 5) {
  let code = "";
  for (let i = 0; i < length; i += 1) {
    code += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return code;
}

function drawCaptcha(canvas, code) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#F5F6F8";
  ctx.fillRect(0, 0, width, height);

  // Subtle noise lines
  for (let i = 0; i < 4; i += 1) {
    ctx.strokeStyle = "rgba(107, 114, 128, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.random() * width, Math.random() * height);
    ctx.lineTo(Math.random() * width, Math.random() * height);
    ctx.stroke();
  }

  // Subtle noise dots
  for (let i = 0; i < 18; i += 1) {
    ctx.fillStyle = "rgba(107, 114, 128, 0.4)";
    ctx.beginPath();
    ctx.arc(
      Math.random() * width,
      Math.random() * height,
      1.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Draw tilted characters
  const colors = ["#111111", "#20242A", "#980E16", "#414854"];
  const step = width / (code.length + 1);
  for (let i = 0; i < code.length; i += 1) {
    const x = step * (i + 1);
    const y = height / 2 + (Math.random() * 6 - 3);
    const angle = (Math.random() - 0.5) * 0.45;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.font = "bold 22px Poppins, sans-serif";
    ctx.fillStyle = colors[i % colors.length];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }
}

function TurnstileCaptcha({ onVerify, onExpire, resetKey = 0 }) {
  const canvasRef = useRef(null);
  const [code, setCode] = useState(() => generateCode(5));
  const [input, setInput] = useState("");

  const refreshCode = useCallback(() => {
    const next = generateCode(5);
    setCode(next);
    setInput("");
    onExpire?.();
  }, [onExpire]);

  useEffect(() => {
    drawCaptcha(canvasRef.current, code);
  }, [code]);

  useEffect(() => {
    if (resetKey > 0) {
      refreshCode();
    }
  }, [resetKey, refreshCode]);

  const handleInputChange = (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    setInput(val);
    if (val.length === code.length && val === code) {
      onVerify?.(val);
    } else {
      onVerify?.("");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <canvas
        ref={canvasRef}
        width={150}
        height={44}
        aria-label="Security verification code"
        className="h-[44px] w-[150px] shrink-0 rounded-[8px] border border-[#D1D5DB] bg-[#F5F6F8] select-none"
      />

      <button
        type="button"
        onClick={refreshCode}
        aria-label="Refresh verification code"
        className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#D1D5DB] bg-white text-[#414854] transition-colors hover:border-[#980E16] hover:text-[#980E16]"
      >
        <RotateCcw className="h-4 w-4" />
      </button>

      <input
        type="text"
        value={input}
        onChange={handleInputChange}
        maxLength={5}
        placeholder="ENTER CODE"
        aria-label="Enter security verification code"
        className="h-[44px] min-w-[140px] flex-1 rounded-[8px] border border-[#D1D5DB] bg-white px-3.5 text-sm font-semibold tracking-widest text-[#111111] uppercase placeholder:font-medium placeholder:tracking-wider placeholder:text-[#6B7280] focus:border-[#980E16] focus:outline-none"
      />
    </div>
  );
}

export default TurnstileCaptcha;
