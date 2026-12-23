export const navLinks = [
  { label: "About Us", href: "/about-us" },
  {
    label: "Products",
    href: "/#products",
    dropdown: [
      { label: "Induction Power Supply Unit (IPSU)", href: "/products/ipsu" },
    ],
  },
  {
    label: "Applications",
    href: "/#applications",
    dropdown: [
      {
        label: "Induction Scan Hardening",
        href: "/applications/induction-scan-hardening",
      },
      {
        label: "Brazing & Soldering System",
        href: "/applications/brazing-soldering-system",
      },
      {
        label: "Induction Heat Treating",
        href: "/applications/induction-heat-treating",
      },
      {
        label: "Induction Forging",
        href: "/applications/induction-forging",
      },
      {
        label: "Melting Systems",
        href: "/applications/melting-systems",
      },
      {
        label: "Miscellaneous Applications",
        href: "/applications/miscellaneous-applications",
      },
    ],
  },
  { label: "Industries", href: "/industries" },
  { label: "Clients", href: "/clients" },
  { label: "Gallery", href: "/gallery" },
  { label: "Blog", href: "/blog" },
];

export const footerLinks = {
  products: [
    { label: "Induction Power Supply Unit (IPSU)", href: "/#products" },
    { label: "Induction Systems", href: "/#products" },
    { label: "Forging Systems", href: "/#applications" },
    { label: "Melting Systems", href: "/#applications" },
    { label: "Custom Solutions", href: "/#research" },
  ],
  company: [
    { label: "About Us", href: "/about-us" },
    { label: "Applications", href: "/#applications" },
    { label: "Industries", href: "/industries" },
    { label: "Clients", href: "/clients" },
    { label: "Blog", href: "/blog" },
    { label: "Research & Development", href: "/#research" },
    { label: "Contact Us", href: "/contact-us" },
  ],
  contact: {
    email: "sales@hfpowertech.com",
    phones: ["+91 86674 23855", "+91 93806 45508"],
    address: "No.33/26, Thiruneermalai Road, Nagelkeni, Chennai – 600044.",
  },
};
