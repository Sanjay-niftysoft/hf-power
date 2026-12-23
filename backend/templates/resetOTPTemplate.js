export function resetOTPTemplate({ name, otp }) {
  return `
  <div style="font-family: Inter, Arial, sans-serif; background:#ffffff; color:#111111; max-width:560px; margin:0 auto; padding:32px 24px; border:1px solid #e5e5e5; border-radius:12px;">
    <div style="border-bottom:2px solid #980E16; padding-bottom:16px; margin-bottom:24px;">
      <h2 style="margin:0; font-size:20px; color:#980E16; letter-spacing:0.5px;">HF POWER TECHNOLOGIES</h2>
    </div>
    <p style="font-size:15px; line-height:1.6; margin:0 0 16px;">Hello ${name},</p>
    <p style="font-size:15px; line-height:1.6; margin:0 0 20px;">We received a request to reset your password. Your verification code is:</p>
    <div style="background:#f5f6f8; border:1px solid #e5e5e5; border-radius:10px; padding:20px; text-align:center; margin:0 0 20px;">
      <span style="font-size:32px; font-weight:700; letter-spacing:8px; color:#111111;">${otp}</span>
    </div>
    <p style="font-size:14px; color:#555555; margin:0 0 12px;">This code expires in 5 minutes.</p>
    <p style="font-size:13px; color:#777777; margin:0;">If you did not request a password reset, you can ignore this email.</p>
  </div>`;
}
