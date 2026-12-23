import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import EnquiryModal from "../common/EnquiryModal";
import WhatsAppButton from "../common/WhatsAppButton";

function MainLayout() {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const openEnquiry = () => setEnquiryOpen(true);
  const closeEnquiry = () => setEnquiryOpen(false);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header onOpenEnquiry={openEnquiry} />
      <main className="flex-1">
        <Outlet context={{ onOpenEnquiry: openEnquiry }} />
      </main>
      <Footer />
      <WhatsAppButton />
      <EnquiryModal isOpen={enquiryOpen} onClose={closeEnquiry} />
    </div>
  );
}

export default MainLayout;
