import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "../components/layout/MainLayout";
import ScrollToTop from "../components/common/ScrollToTop";
import Home from "../pages/Home";
import AboutUs from "../pages/AboutUs";
import IndustriesPage from "../pages/IndustriesPage";
import ContactUs from "../pages/ContactUs";
import GalleryPage from "../pages/GalleryPage";
import ProductIPSU from "../pages/ProductIPSU";
import ApplicationDetails from "../pages/ApplicationDetails";
import { AuthProvider } from "../context/AuthContext";
import { Toaster } from "react-hot-toast";
import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";
import Login from "../pages/Login";
import LoginOTP from "../pages/LoginOTP";
import ForgotPassword from "../pages/ForgotPassword";
import VerifyResetOTP from "../pages/VerifyResetOTP";
import ResetPassword from "../pages/ResetPassword";
import Dashboard from "../pages/Dashboard";
import AdminEnquiries from "../pages/AdminEnquiries";
import AdminEnquiryDetails from "../pages/AdminEnquiryDetails";
import AdminGallery from "../pages/AdminGallery";
import AdminIndustries from "../pages/AdminIndustries";
import AdminCatalogList from "../pages/AdminCatalogList";
import AdminCatalogEditor from "../pages/AdminCatalogEditor";
import ClientsPage from "../pages/ClientsPage";
import AdminClients from "../pages/AdminClients";
import AdminAboutUs from "../pages/AdminAboutUs";
import BlogListPage from "../pages/BlogListPage";
import BlogDetailsPage from "../pages/BlogDetailsPage";
import AdminBlogs from "../pages/AdminBlogs";
import AdminBlogEditor from "../pages/AdminBlogEditor";
import AdminHomepageSettings from "../pages/AdminHomepageSettings";
import NotFound from "../pages/NotFound";

function AppRoutes() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <BrowserRouter basename="/demo/hf-power">
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="about-us" element={<AboutUs />} />
            <Route path="industries" element={<IndustriesPage />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="contact-us" element={<ContactUs />} />
            <Route path="gallery" element={<GalleryPage />} />
            <Route path="blog" element={<BlogListPage />} />
            <Route path="blog/:slug" element={<BlogDetailsPage />} />
            <Route path="products/ipsu" element={<ProductIPSU />} />
            <Route path="products/:slug" element={<ProductIPSU />} />
            <Route
              path="induction-scan-hardening"
              element={<ApplicationDetails />}
            />
            <Route path="applications/:slug" element={<ApplicationDetails />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Admin Auth Routes (Standalone Glassmorphism Layout) */}
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin/verify-login-otp" element={<LoginOTP />} />
            <Route path="/admin/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin/verify-reset-otp" element={<VerifyResetOTP />} />
            <Route path="/admin/reset-password" element={<ResetPassword />} />
          </Route>

          {/* Protected Admin Dashboard */}
          <Route element={<ProtectedRoute />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/enquiries" element={<AdminEnquiries />} />
            <Route
              path="/admin/enquiries/:id"
              element={<AdminEnquiryDetails />}
            />
            <Route path="/admin/gallery" element={<AdminGallery />} />
            <Route path="/admin/industries" element={<AdminIndustries />} />
            <Route
              path="/admin/homepage-settings"
              element={<AdminHomepageSettings />}
            />
            <Route
              path="/admin/products"
              element={<AdminCatalogList type="products" />}
            />
            <Route
              path="/admin/products/add"
              element={<AdminCatalogEditor type="products" />}
            />
            <Route
              path="/admin/products/edit/:id"
              element={<AdminCatalogEditor type="products" />}
            />
            <Route
              path="/admin/applications"
              element={<AdminCatalogList type="applications" />}
            />
            <Route
              path="/admin/applications/add"
              element={<AdminCatalogEditor type="applications" />}
            />
            <Route
              path="/admin/applications/edit/:id"
              element={<AdminCatalogEditor type="applications" />}
            />
            <Route path="/admin/clients" element={<AdminClients />} />
            <Route path="/admin/about-us" element={<AdminAboutUs />} />
            <Route path="/admin/blogs" element={<AdminBlogs />} />
            <Route path="/admin/blogs/create" element={<AdminBlogEditor />} />
            <Route path="/admin/blogs/edit/:id" element={<AdminBlogEditor />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default AppRoutes;
