import nodemailer from 'nodemailer'

export interface ContactPayload {
  name: string
  email: string
  message: string
}

export async function sendContactEmail(payload: ContactPayload): Promise<{ ok: boolean; error?: string }> {
  const { name, email, message } = payload

  if (!name.trim() || !email.trim() || !message.trim()) {
    return { ok: false, error: 'All fields are required' }
  }

  const gmailUser = process.env.GMAIL_USER
  const gmailPass = process.env.GMAIL_APP_PASSWORD

  if (!gmailUser || !gmailPass) {
    return { ok: false, error: 'Email service not configured' }
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    })

    // 1. Send notification email to agency inbox
    await transporter.sendMail({
      from: `orbitly <${gmailUser}>`,
      to: gmailUser,
      replyTo: email,
      subject: `New inquiry from ${name} — orbitly`,
      html: `
        <div style="font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
          <h2 style="font-weight: 600; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; margin-bottom: 16px;">New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          <p><strong>Message:</strong></p>
          <div style="background: #f9fafb; padding: 16px; border-radius: 6; border-left: 4px solid #ef4444; margin: 12px 0;">
            ${message.replace(/\n/g, '<br>')}
          </div>
        </div>
      `,
    })

    // 2. Send confirmation auto-responder to the user's email
    const plainText = `Thanks for reaching out, ${name.split(' ')[0]}! We've received your message and will get back to you soon. Reply to this email if you need anything else. - orbitly`

    const html = `
      <div style="font-family: system-ui, -apple-system, sans-serif; color: #111827; max-width: 560px; margin: 0 auto; padding: 32px 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h1 style="font-size: 20px; font-weight: 600; margin-bottom: 16px;">Thanks for reaching out, ${name.split(' ')[0]}!</h1>
        <p style="font-size: 14px; line-height: 1.6; color: #4b5563; margin-bottom: 16px;">
          We've received your message regarding your project. Our team is reviewing the details and will get back to you shortly.
        </p>
        <p style="font-size: 13px; line-height: 1.6; color: #6b7280; margin-bottom: 24px;">
          If you have any extra context or assets to share in the meantime, feel free to reply directly to this email.
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        <p style="font-size: 11px; color: #9ca3af; margin: 0;">
          <strong>orbitly</strong> &mdash; Digital Design & Engineering
        </p>
      </div>
    `

    await transporter.sendMail({
      from: `orbitly <${gmailUser}>`,
      to: email,
      subject: "We received your message — orbitly",
      text: plainText,
      html,
      headers: { 'List-Unsubscribe': '<mailto:unsubscribe@orbitly.com>', 'Feedback-Loop': 'opt-in' },
    })

    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

export default async (req: any, res: any) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }
  const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  const result = await sendContactEmail(payload)
  return res.status(result.ok ? 200 : 400).json(result)
}
