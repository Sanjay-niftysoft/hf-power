# HF Power Technologies – Comprehensive Copyright, IP & Licence Audit Report

**Audit Date:** 2026-12-17  
**Scope:** Complete `frontend/` and `backend/` codebase, public assets, dependencies, fonts, icons, and external embeds.  
**Mode:** Read-only audit (no source files modified).

## 1. Project Inventory
- **Pages (`frontend/src/pages/`):** 14 (`Home`, `AboutUs`, `ProductIPSU`, `ApplicationDetails` covering 6 dynamic routes, `IndustriesPage`, `GalleryPage`, `ContactUs`, `Login`, `LoginOTP`, `ForgotPassword`, `VerifyResetOTP`, `ResetPassword`, `Dashboard`, `NotFound`)
- **Frontend Source Files:** 101
- **Backend Source Files:** 26
- **Images (`public/` & `src/`):** 193 raster images (`.png`, `.jpg`, `.jpeg`, `.webp`, `.ico`) + 4 `.svg` files
- **Direct Dependencies:** 29 total (18 frontend, 11 backend — all MIT, ISC, Apache-2.0, or BSD-compatible; 0 GPL/AGPL)
- **Fonts:** `Poppins`, `Inter` (Google Fonts — SIL Open Font License 1.1)
- **Icons:** `lucide-react` (ISC License)
- **External Resources:** Google Fonts, Google Maps iframe embed (`ContactUs.jsx`)

## 2. Key Findings by Category
- **Dependencies & Fonts & Icons (VERIFIED – LOW):** All 29 direct npm packages use permissive open-source licences (MIT/ISC/Apache-2.0). `Poppins` and `Inter` are OFL-1.1. `lucide-react` is ISC.
- **Client Logos (`frontend/public/client/`, 16+ files) (UNVERIFIED – MEDIUM):** Third-party trademarks (Brakes India, Ceekay Daikin, Devgiri Forgings, Hiten Fasteners, HSI Automotives, IP Rings, Lucas TVS, MM Forgings, Monal Chains, Precision Heat Treat, Rane TRW, Sisco, SPM India, Susira Industries, Tube Products, Wipro). Written permission / brand usage confirmation from HF Power Technologies is recommended.
- **Product, Application & Gallery Photographs (`public/gallery/`, `public/application/`, `public/product/`) (UNVERIFIED – MEDIUM):** Appears to be HF Power industrial equipment photography, but lacks embedded EXIF copyright/author metadata or written ownership confirmation.
- **Admin Login Background (`public/bg_1.png`, `public/images/login-bg.png`) (UNVERIFIED – MEDIUM):** Floating 3D black-cube background; commercial licence/origin should be documented or replaced with an internally generated/licensed asset.
- **Hero & Banner Cutouts (`public/banner-image/`, `src/product.png`) (UNVERIFIED – MEDIUM):** Require client confirmation of ownership and technical accuracy (control panel readings, branding).

## 3. Audit Limitations
- No automated reverse-image search API or external web-scraping tool was executed against third-party stock databases.
- Ownership of client-supplied photographs cannot be proven from file metadata alone and requires written client sign-off.
