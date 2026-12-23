import { Loader2 } from "lucide-react";

function Loader({ fullScreen = false }) {
  return (
    <div
      className={`flex items-center justify-center ${
        fullScreen ? "min-h-[100dvh] bg-[#F5F6F8]" : "py-10"
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-[#111111]" />
    </div>
  );
}

export default Loader;
