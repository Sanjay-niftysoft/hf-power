import { Product } from "../models/Product.js";
import { Application } from "../models/Application.js";
import { Industry } from "../models/Industry.js";
import { Gallery } from "../models/Gallery.js";
import { Client } from "../models/Client.js";
import { Blog } from "../models/Blog.js";
import { Enquiry } from "../models/Enquiry.js";
import { AboutPage } from "../models/AboutPage.js";

function startOfTodayIST() {
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);
  istNow.setUTCHours(0, 0, 0, 0);
  return new Date(istNow.getTime() - istOffsetMs);
}

/**
 * GET /api/admin/dashboard/overview
 * Returns live MongoDB counts across all CMS modules + Enquiries,
 * latest 5 enquiries, latest 8 updated content records, and About Us lastUpdated.
 */
export async function getDashboardOverview(_req, res, next) {
  try {
    const todayStart = startOfTodayIST();

    const [
      // Products
      productsTotal,
      productsPublished,
      // Applications
      applicationsTotal,
      applicationsPublished,
      // Industries
      industriesTotal,
      industriesPublished,
      // Gallery
      galleryTotal,
      galleryPublished,
      // Clients
      clientsTotal,
      clientsPublished,
      clientsMarquee,
      // Blogs
      blogsTotal,
      blogsPublished,
      // Enquiries
      enqTotal,
      enqToday,
      enqNotVisited,
      enqVisited,
      enqReplied,
      enqFollowUp,
      enqCompleted,
      recentEnquiries,
      // Recent Content per module
      recentProducts,
      recentApplications,
      recentIndustries,
      recentGallery,
      recentClients,
      recentBlogs,
      aboutDoc,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isPublished: true }),

      Application.countDocuments(),
      Application.countDocuments({ isPublished: true }),

      Industry.countDocuments(),
      Industry.countDocuments({ isPublished: true }),

      Gallery.countDocuments(),
      Gallery.countDocuments({ isPublished: true }),

      Client.countDocuments(),
      Client.countDocuments({ isPublished: true }),
      Client.countDocuments({ isPublished: true, showInMarquee: true }),

      Blog.countDocuments(),
      Blog.countDocuments({ status: "published" }),

      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: todayStart } }),
      Enquiry.countDocuments({ readStatus: "not_visited" }),
      Enquiry.countDocuments({ readStatus: "visited" }),
      Enquiry.countDocuments({ replied: true }),
      Enquiry.countDocuments({ enquiryStatus: "Follow-up" }),
      Enquiry.countDocuments({ enquiryStatus: "Completed" }),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("enquiryId fullName name subject createdAt readStatus enquiryStatus")
        .lean(),

      Product.find()
        .sort({ updatedAt: -1 })
        .limit(4)
        .select("name slug mainImage images isPublished updatedAt")
        .lean(),
      Application.find()
        .sort({ updatedAt: -1 })
        .limit(4)
        .select("name slug mainImage images isPublished updatedAt")
        .lean(),
      Industry.find()
        .sort({ updatedAt: -1 })
        .limit(4)
        .select("title image isPublished updatedAt")
        .lean(),
      Gallery.find()
        .sort({ updatedAt: -1 })
        .limit(4)
        .select("title image isPublished updatedAt")
        .lean(),
      Client.find()
        .sort({ updatedAt: -1 })
        .limit(4)
        .select("name logo isPublished updatedAt")
        .lean(),
      Blog.find()
        .sort({ updatedAt: -1 })
        .limit(4)
        .select("title featuredImage status updatedAt")
        .lean(),
      AboutPage.findOne()
        .sort({ updatedAt: -1 })
        .select("updatedAt")
        .lean(),
    ]);

    const recentContent = [
      ...recentProducts.map((p) => ({
        id: String(p._id),
        title: p.name || "Untitled Product",
        module: "Products",
        thumbnail: p.mainImage || p.images?.[0]?.url || "",
        isPublished: Boolean(p.isPublished),
        updatedAt: p.updatedAt,
        editUrl: `/admin/products/edit/${p._id}`,
      })),
      ...recentApplications.map((a) => ({
        id: String(a._id),
        title: a.name || "Untitled Application",
        module: "Applications",
        thumbnail: a.mainImage || a.images?.[0]?.url || "",
        isPublished: Boolean(a.isPublished),
        updatedAt: a.updatedAt,
        editUrl: `/admin/applications/edit/${a._id}`,
      })),
      ...recentIndustries.map((i) => ({
        id: String(i._id),
        title: i.title || "Untitled Industry",
        module: "Industries",
        thumbnail: i.image || "",
        isPublished: Boolean(i.isPublished),
        updatedAt: i.updatedAt,
        editUrl: "/admin/industries",
      })),
      ...recentGallery.map((g) => ({
        id: String(g._id),
        title: g.title || "Gallery Image",
        module: "Gallery",
        thumbnail: g.image || "",
        isPublished: Boolean(g.isPublished),
        updatedAt: g.updatedAt,
        editUrl: "/admin/gallery",
      })),
      ...recentClients.map((c) => ({
        id: String(c._id),
        title: c.name || "Client",
        module: "Clients",
        thumbnail: c.logo || "",
        isPublished: Boolean(c.isPublished),
        updatedAt: c.updatedAt,
        editUrl: "/admin/clients",
      })),
      ...recentBlogs.map((b) => ({
        id: String(b._id),
        title: b.title || "Untitled Blog",
        module: "Blogs",
        thumbnail: b.featuredImage || "",
        isPublished: b.status === "published",
        updatedAt: b.updatedAt,
        editUrl: `/admin/blogs/edit/${b._id}`,
      })),
    ];

    if (aboutDoc?.updatedAt) {
      recentContent.push({
        id: "about-us",
        title: "About Us Page",
        module: "About Us",
        thumbnail: "",
        isPublished: true,
        updatedAt: aboutDoc.updatedAt,
        editUrl: "/admin/about-us",
      });
    }

    recentContent.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    const testMode = process.env.ENQUIRY_TEST_MODE === "true";
    const testEmail = process.env.ENQUIRY_TEST_EMAIL || "";

    return res.json({
      success: true,
      testMode,
      testEmail,
      products: {
        total: productsTotal,
        published: productsPublished,
        drafts: Math.max(0, productsTotal - productsPublished),
      },
      applications: {
        total: applicationsTotal,
        published: applicationsPublished,
        drafts: Math.max(0, applicationsTotal - applicationsPublished),
      },
      industries: {
        total: industriesTotal,
        published: industriesPublished,
        drafts: Math.max(0, industriesTotal - industriesPublished),
      },
      gallery: {
        total: galleryTotal,
        published: galleryPublished,
        drafts: Math.max(0, galleryTotal - galleryPublished),
      },
      clients: {
        total: clientsTotal,
        published: clientsPublished,
        marquee: clientsMarquee,
      },
      blogs: {
        total: blogsTotal,
        published: blogsPublished,
        drafts: Math.max(0, blogsTotal - blogsPublished),
      },
      aboutUs: {
        updatedAt: aboutDoc?.updatedAt || null,
      },
      enquiries: {
        total: enqTotal,
        today: enqToday,
        notVisited: enqNotVisited,
        visited: enqVisited,
        replied: enqReplied,
        followUp: enqFollowUp,
        completed: enqCompleted,
      },
      recentEnquiries,
      recentContent: recentContent.slice(0, 8),
    });
  } catch (err) {
    return next(err);
  }
}
