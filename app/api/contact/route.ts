import { NextResponse } from "next/server";
import { z } from "zod";

const ContactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please provide a valid email address"),
  projectType: z.string().optional(),
  message: z.string().min(10, "Please provide at least 10 characters describing your project").max(3000),
  budget: z.string().optional(),
  timeline: z.string().optional(),
  // Honeypot field: must be empty
  website_hp: z.string().optional(),
  turnstileToken: z.string().optional(),
});

// Simple in-memory rate limiter per IP: max 5 requests per 10 minutes
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.expiresAt) {
    rateLimitMap.set(ip, { count: 1, expiresAt: now + 10 * 60 * 1000 });
    return false;
  }
  if (entry.count >= 5) {
    return true;
  }
  entry.count++;
  return false;
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before submitting again." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const result = ContactSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid form input", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;

    // Check honeypot: silent success to bot without sending email
    if (data.website_hp && data.website_hp.length > 0) {
      console.warn("[Contact Bot Trapped]", { ip });
      return NextResponse.json({ success: true });
    }

    // Verify Cloudflare Turnstile if secret key is configured
    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
    if (turnstileSecret && data.turnstileToken) {
      try {
        const verifyRes = await fetch(
          "https://challenges.cloudflare.com/turnstile/v0/siteverify",
          {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
              secret: turnstileSecret,
              response: data.turnstileToken,
              remoteip: ip,
            }),
          }
        );
        const verifyJson = await verifyRes.json();
        if (!verifyJson.success) {
          return NextResponse.json(
            { error: "Bot verification failed. Please try again." },
            { status: 400 }
          );
        }
      } catch (err) {
        console.error("[Turnstile Verification Error]", err);
      }
    }

    const rawRecipients =
      process.env.CONTACT_TO_EMAIL || "haftechhq@gmail.com,ariyofaruq1@gmail.com";
    const recipients = rawRecipients
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
    const sender = process.env.CONTACT_FROM_EMAIL || "HafTech Studio <onboarding@resend.dev>";
    const apiKey = process.env.EMAIL_API_KEY;

    if (apiKey) {
      // In production with Resend API configured
      try {
        const resendRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: sender,
            to: recipients,
            reply_to: data.email,
            subject: `[HafTech Enquiry] from ${data.name}`,
            text: `
Name: ${data.name}
Email: ${data.email}
Project Type: ${data.projectType ?? "Unspecified"}
Budget: ${data.budget ?? "Unspecified"}
Timeline: ${data.timeline ?? "Unspecified"}

Message:
${data.message}
            `.trim(),
          }),
        });

        if (!resendRes.ok) {
          const errText = await resendRes.text();
          console.error("[Resend Error]", errText);
          return NextResponse.json(
            {
              error:
                "Email delivery failed. Please contact haftechhq@gmail.com or WhatsApp directly.",
            },
            { status: 502 }
          );
        }

        // Send a styled HafTech acknowledgment reply to the visitor (non-blocking)
        const isCall = (data.projectType || "").toLowerCase().includes("call booking");
        const ackSubject = isCall
          ? "We've Received Your Call Request — HafTech"
          : "We've Received Your Message — HafTech";
        const ackHtml = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f4f5f7; color: #1b222a; padding: 32px 16px;">
            <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e5ea; border-radius: 8px; overflow: hidden;">
              <div style="padding: 20px 28px; border-bottom: 1px solid #eaecf0; display: flex; align-items: center; justify-content: space-between;">
                <img src="https://haftech.site/brand/haftech-logo.webp" alt="HafTech" height="22" style="height: 22px; width: auto; display: block;" />
                <span style="font-family: monospace; font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: #667085;">NOTIFICATION | ACKNOWLEDGEMENT</span>
              </div>

              <div style="padding: 32px 28px 24px;">
                <div style="text-align: center; margin-bottom: 24px;">
                  <h1 style="font-size: 24px; font-weight: 700; margin: 0 0 6px; color: #1b222a; letter-spacing: -0.02em;">
                    ${isCall ? "We've Received Your Call Request!" : "We've Received Your Message!"}
                  </h1>
                  <p style="font-size: 14px; color: #52606d; margin: 0;">
                    Thank you for reaching out to HafTech.
                  </p>
                </div>

                <p style="font-size: 14px; line-height: 1.6; color: #334155; margin: 0 0 12px;">
                  Hi ${data.name},
                </p>
                <p style="font-size: 14px; line-height: 1.65; color: #334155; margin: 0 0 20px;">
                  Thanks for contacting us. This is Faruq from the HafTech team. We wanted to let you know that your ${isCall ? "call request" : "message"} safely landed in our inbox! We&apos;re already reviewing your details and will get back to you with a thoughtful response shortly (usually within 24 hours).
                </p>

                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 14px 16px; margin: 0 0 24px;">
                  <p style="font-size: 13px; font-weight: 600; color: #1e293b; margin: 0 0 6px;">What happens next?</p>
                  <p style="font-size: 12px; color: #475569; margin: 0;">
                    1. Reviewing details &nbsp;·&nbsp; 2. Crafting response &nbsp;·&nbsp; 3. Getting back to you
                  </p>
                </div>

                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 24px;">
                  <tr>
                    <td style="padding-right: 12px; vertical-align: middle;">
                      <img src="https://haftech.site/brand/founder-portrait.jpg" alt="Faruq" width="44" height="44" style="width: 44px; height: 44px; border-radius: 999px; object-fit: cover; display: block; border: 1px solid #cbd5e1;" />
                    </td>
                    <td style="vertical-align: middle;">
                      <p style="font-size: 12px; color: #64748b; margin: 0 0 2px;">Warmly,</p>
                      <p style="font-size: 14px; font-weight: 700; color: #1b222a; margin: 0 0 2px;">Faruq</p>
                      <p style="font-size: 12px; color: #475569; margin: 0;">HafTech Team · <a href="mailto:hello@haftech.site" style="color: #344c68; text-decoration: none;">hello@haftech.site</a></p>
                    </td>
                  </tr>
                </table>

                <div style="text-align: center;">
                  <a href="https://haftech.site" style="display: inline-block; background: #344c68; color: #faf9f6; font-size: 13px; font-weight: 600; text-decoration: none; padding: 11px 24px; border-radius: 4px;">
                    Visit HafTech
                  </a>
                </div>
              </div>

              <div style="padding: 16px 28px 22px; border-top: 1px solid #eaecf0; text-align: center;">
                <p style="font-size: 11px; color: #64748b; margin: 0 0 6px;">
                  <a href="https://haftech.site" style="color: #344c68; text-decoration: none;">Our Website</a>
                  &nbsp;|&nbsp;
                  <a href="https://haftech.site/contact" style="color: #344c68; text-decoration: none;">Contact</a>
                  &nbsp;|&nbsp;
                  <a href="https://haftech.site/privacy" style="color: #344c68; text-decoration: none;">Privacy Policy</a>
                </p>
                <p style="font-size: 11px; color: #94a3b8; margin: 0;">
                  © ${new Date().getFullYear()} HafTech. You received this email because you sent an inquiry via our contact form.
                </p>
              </div>
            </div>
          </div>
        `.trim();

        // Attempt auto-reply safely (sandbox onboarding@resend.dev may skip external recipients)
        fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: sender,
            to: data.email,
            reply_to: "haftechhq@gmail.com",
            subject: ackSubject,
            html: ackHtml,
            text: `Hi ${data.name},\n\nThanks for contacting us. This is Faruq from the HafTech team. We received your ${isCall ? "call request" : "message"} and will get back to you shortly (usually within 24 hours).\n\nWhat happens next?\n1. Reviewing details · 2. Crafting response · 3. Getting back to you\n\nWarmly,\nFaruq\nHafTech Team · hello@haftech.site\nhttps://haftech.site`,
          }),
        }).catch((err) => {
          console.warn("[Resend Ack Skipped]", err);
        });

        // Send clean HafTech-themed acknowledgment email to the sender
        // (Non-blocking so sandbox/unverified domain limits never break form submission)
        if (!sender.includes("onboarding@resend.dev")) {
          const firstName = data.name.trim().split(/\s+/)[0] || "there";
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: sender,
              to: data.email,
              reply_to: "haftechhq@gmail.com",
              subject: "We received your message — HafTech Studio",
              text: `Hi ${firstName},\n\nThank you for reaching out to HafTech Studio. We have received your ${data.projectType || "enquiry"} and will review your details and get back to you as soon as possible.\n\nBest regards,\nFaruq — HafTech Studio\nhttps://haftech.site`,
              html: `
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:24px;background-color:#faf9f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1c1e21;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e4e2dc;border-top:3px solid #344c68;padding:32px;">
      <p style="margin:0 0 16px;font-family:monospace;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#344c68;">HafTech Studio</p>
      <h1 style="margin:0 0 16px;font-size:22px;font-weight:500;color:#1c1e21;">We've received your message, ${firstName}.</h1>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
        Thank you for reaching out. We've received your <strong>${data.projectType || "enquiry"}</strong>${data.timeline ? ` (${data.timeline})` : ""} and our engineering team will review it and get back to you as soon as possible.
      </p>
      <div style="margin:24px 0;padding:16px;background:#faf9f6;border:1px solid #e4e2dc;font-size:13px;line-height:1.5;color:#374151;">
        <div style="font-family:monospace;font-size:10px;text-transform:uppercase;letter-spacing:0.1em;color:#6b7280;margin-bottom:6px;">Your Summary</div>
        ${data.message.replace(/</g, "&lt;").replace(/>/g, "&gt;")}
      </div>
      <p style="margin:0;font-size:13px;color:#4b5563;">
        Best regards,<br />
        <strong style="color:#1c1e21;">Faruq</strong> · HafTech Studio<br />
        <a href="https://haftech.site" style="color:#344c68;text-decoration:none;">haftech.site</a>
      </p>
    </div>
  </body>
</html>
              `.trim(),
            }),
          }).catch((ackErr) => console.error("[Ack Email Error]", ackErr));
        }
      } catch (err) {
        console.error("[Email Dispatch Exception]", err);
        return NextResponse.json(
          {
            error:
              "Email service unreachable. Please contact haftechhq@gmail.com or WhatsApp directly.",
          },
          { status: 502 }
        );
      }
    } else {
      // Development or unconfigured mail provider: log submission cleanly
      console.log("[Contact Submission Received - NO EMAIL_API_KEY]", {
        to: recipients,
        sender: data.email,
        name: data.name,
        type: data.projectType,
        messagePreview: data.message.slice(0, 80),
      });
    }

    return NextResponse.json({
      success: true,
      message: "Thank you for reaching out. We will review your requirements and respond shortly.",
    });
  } catch (error) {
    console.error("[Contact Route Exception]", error);
    return NextResponse.json(
      { error: "An unexpected error occurred while processing your message." },
      { status: 500 }
    );
  }
}
