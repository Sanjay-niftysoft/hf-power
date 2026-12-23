function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatIST(date) {
  return new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function enquiryNotificationTemplate(enquiry, dashboardUrl) {
  const name = enquiry.fullName || enquiry.name;
  const submitted = formatIST(enquiry.createdAt || Date.now());
  const telHref = `tel:${String(enquiry.phone).replace(/\s+/g, "")}`;

  const html = `
  <div style="font-family: Inter, Arial, sans-serif; background:#F5F6F8; padding:24px; color:#414854;">
    <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E7EB; border-radius:12px; overflow:hidden;">
      <div style="background:#980E16; padding:20px 24px; color:#FFFFFF;">
        <h2 style="margin:0; font-size:18px; letter-spacing:0.5px;">HF POWER TECHNOLOGIES</h2>
        <p style="margin:4px 0 0; font-size:13px; opacity:0.9;">New Customer Enquiry &bull; ${escapeHtml(enquiry.enquiryId)}</p>
      </div>
      <div style="padding:24px;">
        <table style="width:100%; border-collapse:collapse; font-size:14px;">
          <tr><td style="padding:8px 0; color:#6B7280; width:140px;">Enquiry ID</td><td style="padding:8px 0; font-weight:600; color:#171717;">${escapeHtml(enquiry.enquiryId)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7280;">Full Name</td><td style="padding:8px 0; color:#171717;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7280;">Company Name</td><td style="padding:8px 0; color:#171717;">${escapeHtml(enquiry.companyName || "-")}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7280;">Email Address</td><td style="padding:8px 0; color:#171717;">${escapeHtml(enquiry.email)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7280;">Phone Number</td><td style="padding:8px 0; color:#171717;">${escapeHtml(enquiry.phone)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7280;">Subject</td><td style="padding:8px 0; color:#171717;">${escapeHtml(enquiry.subject || "-")}</td></tr>
          <tr><td style="padding:8px 0; color:#6B7280;">Submitted</td><td style="padding:8px 0; color:#171717;">${escapeHtml(submitted)} (IST)</td></tr>
        </table>
        <div style="margin-top:16px; padding:16px; background:#F5F6F8; border-radius:8px;">
          <p style="margin:0 0 6px; font-size:12px; font-weight:600; color:#6B7280; text-transform:uppercase;">Message</p>
          <p style="margin:0; font-size:14px; line-height:1.6; color:#171717;">${escapeHtml(enquiry.message).replace(/\n/g, "<br/>")}</p>
        </div>
        <div style="margin-top:24px; display:flex; gap:10px; flex-wrap:wrap;">
          <a href="${dashboardUrl}" style="display:inline-block; background:#980E16; color:#FFFFFF; text-decoration:none; padding:10px 18px; border-radius:6px; font-size:14px; font-weight:600; margin-right:8px;">View Enquiry in Dashboard</a>
          <a href="mailto:${encodeURIComponent(enquiry.email)}?subject=${encodeURIComponent("Re: " + (enquiry.subject || enquiry.enquiryId))}" style="display:inline-block; background:#414854; color:#FFFFFF; text-decoration:none; padding:10px 18px; border-radius:6px; font-size:14px; font-weight:600; margin-right:8px;">Reply to Customer</a>
          <a href="${telHref}" style="display:inline-block; border:1px solid #414854; color:#414854; text-decoration:none; padding:9px 18px; border-radius:6px; font-size:14px; font-weight:600;">Call Customer</a>
        </div>
      </div>
    </div>
  </div>`;

  const text = `HF POWER TECHNOLOGIES - New Customer Enquiry
Enquiry ID: ${enquiry.enquiryId}
Full Name: ${name}
Company: ${enquiry.companyName || "-"}
Email: ${enquiry.email}
Phone: ${enquiry.phone}
Subject: ${enquiry.subject || "-"}
Submitted: ${submitted} (IST)

Message:
${enquiry.message}

View in Dashboard: ${dashboardUrl}`;

  return { html, text };
}

export function enquiryReplyTemplate({ enquiryId, subject, message, testMode, intendedEmail }) {
  const banner = testMode
    ? `<div style="background:#FEF2F2; border-bottom:1px solid #FECACA; padding:10px 24px; font-size:12px; color:#980E16; font-weight:600;">TEST MODE: Intended recipient was ${escapeHtml(intendedEmail)}</div>`
    : "";

  const html = `
  <div style="font-family: Inter, Arial, sans-serif; background:#F5F6F8; padding:24px; color:#414854;">
    <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E7EB; border-radius:12px; overflow:hidden;">
      <div style="background:#980E16; padding:18px 24px; color:#FFFFFF;">
        <h2 style="margin:0; font-size:18px;">HF POWER TECHNOLOGIES</h2>
      </div>
      ${banner}
      <div style="padding:24px; font-size:14px; line-height:1.7; color:#171717;">
        <p style="margin:0 0 12px; color:#6B7280; font-size:12px;">Ref: ${escapeHtml(enquiryId)} &bull; ${escapeHtml(subject)}</p>
        <div>${escapeHtml(message).replace(/\n/g, "<br/>")}</div>
      </div>
    </div>
  </div>`;

  const text = `${testMode ? `[TEST MODE - Intended for: ${intendedEmail}]\n\n` : ""}${message}`;
  return { html, text };
}
