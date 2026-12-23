function AuthLayout({ children }) {
  return (
    <div className="box-border flex min-h-[100dvh] w-full items-center justify-center overflow-x-hidden bg-white p-6">
      {children}
    </div>
  );
}

export default AuthLayout;
