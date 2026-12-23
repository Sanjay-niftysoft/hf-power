function Footer() {
  return (
    <footer
      style={{
        padding: "1rem",
        borderTop: "1px solid #e5e7eb",
        marginTop: "auto",
        textAlign: "center",
      }}
    >
      <p>&copy; {new Date().getFullYear()} HF Power. All rights reserved.</p>
    </footer>
  );
}

export default Footer;
