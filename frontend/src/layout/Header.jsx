import { Link } from "react-router-dom";

function Header() {
  return (
    <header style={{ padding: "1rem", borderBottom: "1px solid #e5e7eb" }}>
      <nav style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
        <Link to="/" style={{ fontWeight: "bold", textDecoration: "none" }}>
          HF Power
        </Link>
        <Link to="/">Home</Link>
      </nav>
    </header>
  );
}

export default Header;
