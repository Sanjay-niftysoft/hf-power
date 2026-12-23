export function passwordChangedTemplate({ name }) {
  return `
  <div style="font-family: Inter, Arial, sans-serif; background:#ffffff; color:#111111; max-width:560px; margin:0 auto; padding:32px 24px; border:1px solid #e5e5e5; border-radius:12px;">
    <div style="border-bottom:2px solid #980E16; padding-bottom:16px; margin-bottom:24px;">
      <h2 style="margin:0; font-size:20px; color:#980E16; letter-spacing:0.5px;">HF POWER TECHNOLOGIES</h2>
    </div>
    <p style="font-size:15px; line-height:1.6; margin:0 0 16px;">Hello ${name},</p>
    <p style="font-size:15px; line-height:1.6; margin:0 0 16px;">Your account password has been updated successfully.</p>
    <p style="font-size:13px; color:#777777; margin:0;">If you did not make this change, contact your administrator immediately.</p>
  </div>`;
}
