/**
 * Serverless Google Sheets Lead & Newsletter Service
 *
 * Connects all email touchpoints (Footer Newsletter, Blog Articles, Contact Form,
 * Demo Modal, and Price Calculator Quotes) directly to Darafort's Google Sheet
 * via Google Apps Script (`VITE_NEWSLETTER_SHEET_URL`), requiring zero backend server.
 *
 * Uses `text/plain;charset=utf-8` so browsers send a CORS Simple Request without
 * failing on an OPTIONS preflight.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const DEFAULT_SHEET_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbxC9llKB49yVf1OBRGoIatdQliktlymTKzwNGOwC3MJxEQG2z_BaSevTMrMO5C8gyo7/exec'

export function getNewsletterWebhookUrl() {
  return (
    import.meta.env.VITE_NEWSLETTER_SHEET_URL ||
    import.meta.env.VITE_GOOGLE_SHEET_WEBHOOK_URL ||
    DEFAULT_SHEET_WEBHOOK_URL
  ).trim()
}

async function postToGoogleSheet(payload) {
  const webhookUrl = getNewsletterWebhookUrl()

  if (!webhookUrl) {
    throw new Error(
      'Google Sheet webhook is not configured yet. Set VITE_NEWSLETTER_SHEET_URL in your .env file.'
    )
  }

  let response
  try {
    response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        ...payload,
        pagePath: typeof window !== 'undefined' ? window.location.pathname : '/',
        submittedAt: new Date().toISOString(),
      }),
      redirect: 'follow',
    })
  } catch {
    throw new Error('Network error. Please check your connection and try again.')
  }

  if (!response.ok) {
    throw new Error('Unable to complete request right now. Please try again.')
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    throw new Error(
      'Google Sheet webhook requires public access. In Apps Script → Manage deployments, set "Who has access" to "Anyone".'
    )
  }

  if (data && data.success === false) {
    throw new Error(data.message || 'Submission failed. Please try again.')
  }

  return data || { success: true, duplicate: false }
}

/**
 * Subscribe an email address directly to the Newsletter Subscribers sheet tab.
 *
 * @param {Object} params
 * @param {string} params.email - Subscriber email
 * @param {string} [params.source='Footer'] - UI placement where they subscribed
 * @returns {Promise<{ success: boolean, alreadySubscribed: boolean }>}
 */
export async function subscribeToNewsletter({ email, source = 'Footer' }) {
  const cleanEmail = (email || '').trim().toLowerCase()

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.')
  }

  const data = await postToGoogleSheet({
    action: 'newsletter',
    email: cleanEmail,
    source,
    newsletterOptIn: true,
  })

  return {
    success: true,
    alreadySubscribed: Boolean(data?.duplicate),
  }
}

/**
 * Record a full lead (Contact Us, Book a Demo, or Price Calculator Quote)
 * in the Google Sheet `Leads & Inquiries` tab, and automatically add them
 * to the deduplicated `Subscribers` tab when `newsletterOptIn` is true.
 *
 * @param {Object} params
 * @param {string} params.inquiryType - e.g. 'Contact Form' | 'Demo Request' | 'Price Quote'
 * @param {string} params.email - Lead email address
 * @param {string} [params.name] - Full name
 * @param {string} [params.phone] - Phone number
 * @param {string} [params.company] - Company or website
 * @param {string} [params.subject] - Requirement / corridor / product interest
 * @param {string} [params.details] - Additional structured context
 * @param {boolean} [params.newsletterOptIn=true] - Whether to include in newsletter list
 * @param {string} [params.source] - Originating UI component
 */
export async function submitLeadToSheet({
  inquiryType = 'General Inquiry',
  email,
  name = '',
  phone = '',
  company = '',
  subject = '',
  details = '',
  newsletterOptIn = true,
  source = '',
}) {
  const cleanEmail = (email || '').trim().toLowerCase()

  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.')
  }

  const data = await postToGoogleSheet({
    action: 'lead',
    inquiryType,
    email: cleanEmail,
    name: String(name || '').trim(),
    phone: String(phone || '').trim(),
    company: String(company || '').trim(),
    subject: String(subject || '').trim(),
    details: String(details || '').trim(),
    newsletterOptIn: Boolean(newsletterOptIn),
    source: source || inquiryType,
  })

  return {
    success: true,
    alreadySubscribed: Boolean(data?.duplicate),
  }
}

export default {
  subscribeToNewsletter,
  submitLeadToSheet,
  getNewsletterWebhookUrl,
}
