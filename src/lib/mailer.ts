import nodemailer from "nodemailer";

interface MailConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  fromEmail: string;
  notifyEmail: string;
  replyToEmail: string;
}

function getMailConfig(): MailConfig | null {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = Number(process.env.SMTP_PORT || "465");
  const fromEmail = process.env.SMTP_FROM || user || "iiitu20104@gmail.com";
  const notifyEmail = process.env.NOTIFY_EMAIL || user || "iiitu20104@gmail.com";
  const replyToEmail =
    process.env.REPLY_TO || notifyEmail || fromEmail || "iiitu20104@gmail.com";

  if (!host || !user || !pass) {
    return null;
  }

  return { host, port, user, pass, fromEmail, notifyEmail, replyToEmail };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendAdminNotificationEmail(params: {
  name: string;
  email: string;
  message: string;
  messageId: string;
  adminUrl: string;
}): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  const cfg = getMailConfig();
  if (!cfg) {
    return {
      sent: false,
      reason: "SMTP_HOST / SMTP_USER / SMTP_PASS not configured",
    };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  const viewUrl = `${params.adminUrl}?id=${encodeURIComponent(params.messageId)}`;

  const info = await transporter.sendMail({
    from: `"Portfolio Contact" <${cfg.fromEmail}>`,
    to: cfg.notifyEmail,
    replyTo: params.email,
    subject: `New Portfolio Message from ${params.name}`,
    text: [
      `You received a new message on your portfolio:`,
      ``,
      `Name: ${params.name}`,
      `Email: ${params.email}`,
      ``,
      `Message:`,
      params.message,
      ``,
      `View & reply in Admin Inbox:`,
      viewUrl,
    ].join("\n"),
    html: `
      <div style="font-family: Georgia, serif; background:#f6f1e6; color:#1c1917; padding:28px; border:1px solid #d5cab5;">
        <p style="font-family: monospace; font-size:12px; letter-spacing:2px; color:#8a1c1c; margin:0 0 12px;">
          NEW PORTFOLIO INQUIRY
        </p>
        <h2 style="margin:0 0 16px; font-size:22px;">Message from ${escapeHtml(params.name)}</h2>
        <p style="margin:0 0 6px;"><strong>Email:</strong> ${escapeHtml(params.email)}</p>
        <div style="margin:18px 0; padding:16px; background:#faf6ee; border-left:3px solid #8a1c1c; white-space:pre-wrap;">${escapeHtml(params.message)}</div>
        <p style="margin:24px 0 0;">
          <a href="${escapeHtml(viewUrl)}" style="display:inline-block; padding:10px 18px; border:1.5px solid #8a1c1c; color:#8a1c1c; text-decoration:none; font-family:monospace; font-size:13px;">
            Open Admin Inbox &amp; Reply →
          </a>
        </p>
      </div>
    `,
  });

  return { sent: true, messageId: info.messageId };
}

export async function sendUserReplyEmail(params: {
  toEmail: string;
  toName: string;
  originalMessage: string;
  replyBody: string;
  inReplyTo?: string;
}): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  const cfg = getMailConfig();
  if (!cfg) {
    return {
      sent: false,
      reason: "SMTP_HOST / SMTP_USER / SMTP_PASS not configured",
    };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.port === 465,
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  });

  const info = await transporter.sendMail({
    from: `"Abhishek Kushwaha" <${cfg.fromEmail}>`,
    to: params.toEmail,
    replyTo: cfg.replyToEmail,
    subject: `Re: Your message to Abhishek Kushwaha`,
    ...(params.inReplyTo
      ? { inReplyTo: params.inReplyTo, references: params.inReplyTo }
      : {}),
    text: [
      `Hi ${params.toName},`,
      ``,
      params.replyBody,
      ``,
      `— Abhishek Kushwaha`,
      ``,
      `--- Original message ---`,
      params.originalMessage,
    ].join("\n"),
    html: `
      <div style="font-family: Georgia, serif; background:#f6f1e6; color:#1c1917; padding:28px; border:1px solid #d5cab5;">
        <p style="margin:0 0 14px;">Hi ${escapeHtml(params.toName)},</p>
        <div style="margin:0 0 20px; white-space:pre-wrap; line-height:1.6;">${escapeHtml(params.replyBody)}</div>
        <p style="margin:0 0 24px; color:#4b453e;">— Abhishek Kushwaha</p>
        <div style="padding-top:14px; border-top:1px solid #d5cab5; font-size:13px; color:#787066; white-space:pre-wrap;">
          <strong>Your original message:</strong><br/>${escapeHtml(params.originalMessage)}
        </div>
      </div>
    `,
  });

  return { sent: true, messageId: info.messageId };
}
