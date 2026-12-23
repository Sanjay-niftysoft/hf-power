function Button({
  children,
  variant = "primary",
  className = "",
  href,
  onClick,
  type = "button",
  ...props
}) {
  const baseClasses =
    "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[2px] px-6 py-3 text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] cursor-pointer";

  const variants = {
    primary: "bg-[#980E16] text-white hover:bg-[#780B12]",
    secondary: "bg-transparent text-white hover:text-[#F5F6F8] px-2",
    "outline-slate":
      "border border-[#414854] bg-transparent text-[#20242A] hover:bg-[#414854] hover:text-white",
    white: "bg-white text-[#20242A] hover:bg-[#F5F6F8]",
  };

  const combined = `${baseClasses} ${variants[variant] || variants.primary} ${className}`;

  if (href) {
    return (
      <a href={href} className={combined} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={combined} {...props}>
      {children}
    </button>
  );
}

export default Button;
