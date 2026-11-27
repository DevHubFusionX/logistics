import { motion } from 'framer-motion'
import { useState } from 'react'
import { ArrowUpRight, Check, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEO from '@/components/common/SEO'
import httpClient from '@/services/httpClient'
import { submitLeadToSheet, getNewsletterWebhookUrl } from '@/services/newsletterService'

const ease = [0.16, 1, 0.3, 1]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease
    }
  }
}

const checkListItems = [
  "Talk about your custom temperature control needs with our specialists",
  "Hear about vaccine and pharma transport frameworks we've partnered with",
  "Learn how our real-time GPS reefer monitoring operations work"
]

export default function Contact() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    website: '',
    origin: '',
    volume: '',
    requirement: '',
    consent: true
  })
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const requirementLabels = {
        pharma: 'Pharmaceuticals & Vaccines Logistics',
        frozen: 'Frozen Foods & Cold Storage Transport',
        perishable: 'Fresh Fruits, Veggies & Perishables',
        haulage: 'Dedicated Fleet Refrigerated Haulage',
      }

      const fullName = `${form.firstName} ${form.lastName}`.trim()
      const subjectLabel = requirementLabels[form.requirement] || form.requirement || 'General Enquiry'
      const detailsText = [
        `Origin: ${form.origin || 'Not specified'}`,
        `Expected Volume: ${form.volume || 'Not specified'}`,
        `Website: ${form.website || 'Not provided'}`,
      ].join('\n')

      const sheetUrl = getNewsletterWebhookUrl()
      const web3Key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY

      if (sheetUrl) {
        await submitLeadToSheet({
          inquiryType: 'Contact Form',
          email: form.email,
          name: fullName,
          phone: form.phone || '',
          company: form.website || '',
          subject: subjectLabel,
          details: detailsText,
          newsletterOptIn: Boolean(form.consent),
          source: 'Contact Page',
        })
        // Best-effort sync to backend if ever online
        httpClient.request('/contact/', {
          method: 'POST',
          body: JSON.stringify({
            name: fullName,
            email: form.email,
            phone: form.phone || undefined,
            subject: subjectLabel,
            message: detailsText,
          }),
        }).catch(() => {})
      } else if (web3Key) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: web3Key,
            subject: `New Contact Enquiry: ${subjectLabel} — ${fullName}`,
            from_name: 'Darafort Contact Page',
            to: 'contact@darafort.com',
            name: fullName,
            email: form.email,
            phone: form.phone || '',
            newsletter_opt_in: form.consent ? 'Yes' : 'No',
            message: detailsText,
          }),
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.message || 'Submission failed')
      } else {
        await httpClient.request('/contact/', {
          method: 'POST',
          body: JSON.stringify({
            name: fullName,
            email: form.email,
            phone: form.phone || undefined,
            subject: subjectLabel,
            message: detailsText,
          }),
        })
      }

      setSent(true)
    } catch (err) {
      console.error('Contact form submission failed:', err)
      setError(err?.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SEO
        title="Contact Darafort — Refrigerated Truck Hire & Logistics Quote Nigeria"
        description="Request a cold-chain logistics quote from Darafort. Inquire about reliable refrigerated truck hire, pharmaceutical logistics, and temperature-controlled freight across Nigeria."
        keywords="Refrigerated truck hire in Nigeria, Reliable refrigerated trucks for businesses, Best cold-chain logistics companies in Nigeria, Enterprise logistics solutions in Nigeria, B2B logistics companies in Nigeria, Pharmaceutical supply-chain logistics partners"
        canonical="/contact"
        breadcrumbs={[{ name: 'Contact', url: '/contact' }]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'ContactPage',
          'name': 'Contact Darafort',
          'description': 'Get a free cold chain logistics quote from Darafort. Contact us for pharma transport, frozen food haulage, and refrigerated logistics across Nigeria.',
          'url': 'https://daraexpress.com/contact',
          'mainEntity': {
            '@type': 'LocalBusiness',
            'name': 'Darafort',
            'telephone': '+2347030659111',
            'email': 'hello@darafort.com',
            'address': {
              '@type': 'PostalAddress',
              'streetAddress': '3 Kudirat Abiola Way, Oregun',
              'addressLocality': 'Lagos',
              'addressRegion': 'Lagos State',
              'addressCountry': 'NG'
            }
          }
        }}
      />

      {/* Main Section */}
      <section className="bg-slate-50 min-h-screen pt-28 pb-16 md:py-24 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start">

          {/* Left Column: Headline & Details */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-5 flex flex-col items-start text-left pt-4 lg:pt-8"
          >
            <motion.p
              variants={itemVariants}
              className="text-[#0056B8] font-bold text-xs tracking-[0.2em] uppercase mb-4"
            >
              Contact Us
            </motion.p>

            <motion.h1
              variants={itemVariants}
              className="font-heading-unique font-extrabold text-slate-900 leading-[1.08] tracking-tight mb-6"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
            >
              Speak to our cold chain experts.
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="font-body-unique text-slate-600 text-sm sm:text-base leading-relaxed mb-8"
            >
              Submitting an enquiry is the fastest way to get a logistics consultation. If you'd like to discuss custom cold storage, pharma distribution, or nationwide logistics routes, our team is ready to guide you.
            </motion.p>

            {/* Checklist */}
            <div className="space-y-4">
              {checkListItems.map((text, i) => (
                <motion.div
                  key={i}
                  variants={itemVariants}
                  className="flex items-start gap-3.5 text-left"
                >
                  <div className="flex items-center justify-center w-5.5 h-5.5 rounded-full bg-blue-50 text-[#0056B8] flex-shrink-0 mt-0.5 shadow-sm">
                    <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  </div>
                  <span className="font-body-unique text-slate-700 text-sm font-medium leading-relaxed">
                    {text}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Floating Form Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease }}
            className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-8 md:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.03)] w-full"
          >
            {sent ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease }}
                className="flex flex-col items-center justify-center py-20 text-center gap-6"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center shadow-inner">
                  <ArrowUpRight className="w-6 h-6 text-[#0056B8]" />
                </div>
                <h2 className="font-heading-unique font-bold text-slate-900 text-2xl">
                  Enquiry received!
                </h2>
                <p className="font-body-unique text-slate-500 text-sm max-w-sm leading-relaxed">
                  Thank you for reaching out. A cold chain specialist will contact you shortly to guide you.
                </p>
                <Link
                  to="/"
                  className="font-body-unique inline-flex items-center gap-2 px-6 py-3 bg-[#0056B8] hover:bg-blue-700 text-white font-bold rounded-sm text-xs sm:text-sm transition-all"
                >
                  Return to Home
                </Link>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-left font-body-unique">

                {/* First Name & Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">First name*</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Adebayo"
                      value={form.firstName}
                      onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">Last name*</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ogundimu"
                      value={form.lastName}
                      onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">Work email*</label>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">Phone number*</label>
                    <input
                      type="tel"
                      required
                      placeholder="+234 800 000 0000"
                      value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all"
                    />
                  </div>
                </div>

                {/* Company Website */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">Your company website*</label>
                  <input
                    type="url"
                    required
                    placeholder="https://company.com"
                    value={form.website}
                    onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all"
                  />
                </div>

                {/* Origin & Expected Volume */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">Origin Region*</label>
                    <select
                      required
                      value={form.origin}
                      onChange={e => setForm(f => ({ ...f, origin: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-700 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all cursor-pointer appearance-none"
                    >
                      <option value="">Select origin</option>
                      <option value="lagos">Lagos Region</option>
                      <option value="abuja">Abuja Region</option>
                      <option value="south-south">Port Harcourt / South Region</option>
                      <option value="north">Kano / North Region</option>
                      <option value="international">West Africa / International</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">Expected Monthly Volume*</label>
                    <select
                      required
                      value={form.volume}
                      onChange={e => setForm(f => ({ ...f, volume: e.target.value }))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-700 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all cursor-pointer appearance-none"
                    >
                      <option value="">Select volume</option>
                      <option value="small">Less than 5 tons</option>
                      <option value="medium">5 - 20 tons</option>
                      <option value="large">More than 20 tons</option>
                    </select>
                  </div>
                </div>

                {/* Requirement Category */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-widest mb-2">What best describes your business requirements?*</label>
                  <select
                    required
                    value={form.requirement}
                    onChange={e => setForm(f => ({ ...f, requirement: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-700 text-sm focus:outline-none focus:border-[#0056B8] focus:bg-white transition-all cursor-pointer appearance-none"
                  >
                    <option value="">Select requirement type</option>
                    <option value="pharma">Pharmaceuticals & Vaccines Logistics</option>
                    <option value="frozen">Frozen Foods & Cold Storage Transport</option>
                    <option value="perishable">Fresh Fruits, Veggies & Perishables</option>
                    <option value="haulage">Dedicated Fleet Refrigerated Haulage</option>
                  </select>
                </div>

                {/* Consent Checkbox */}
                <div className="flex items-start gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="consent"
                    checked={form.consent}
                    onChange={e => setForm(f => ({ ...f, consent: e.target.checked }))}
                    className="w-4 h-4 rounded border-slate-300 text-[#0056B8] focus:ring-[#0056B8] mt-1 cursor-pointer"
                  />
                  <label htmlFor="consent" className="text-slate-500 text-xs leading-relaxed cursor-pointer select-none">
                    Yes, I'd like to receive updates, offers, and insights from Dara. I can unsubscribe anytime.
                  </label>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
                    {error}
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-3 bg-[#0056B8] hover:bg-[#004bb0] text-white font-bold rounded-sm text-sm transition-all active:scale-[0.98] shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {submitting && (
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    )}
                    {submitting ? 'Sending…' : 'Submit'}
                  </button>
                </div>

              </form>
            )}
          </motion.div>

        </div>
      </section>

      {/* Office Locations Map Section (Bottom) */}
      <section className="h-[360px] sm:h-[440px] relative overflow-hidden bg-slate-100">
        <iframe
          title="DarafortLocation"
          src="https://maps.google.com/maps?q=3+Kudirat+Abiola+Way,+Oregun,+Lagos&t=&z=15&ie=UTF8&iwloc=&output=embed"
          className="absolute inset-0 w-full h-full border-0 grayscale opacity-85"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />

        {/* HQ Coordinates overlay */}
        <div className="absolute bottom-6 left-6 right-6 sm:left-14 sm:right-auto bg-white/95 backdrop-blur border border-slate-100 rounded-2xl px-6 py-4 shadow-xl max-w-sm text-left">
          <p className="text-[#0056B8] text-[10px] font-bold tracking-widest uppercase mb-1">Headquarters</p>
          <p className="font-heading-unique font-bold text-slate-800 text-sm">3 Kudirat Abiola Way, Oregun, Lagos</p>
          <a
            href="https://maps.google.com/?q=3+Kudirat+Abiola+Way+Oregun+Lagos+Nigeria"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#0056B8] text-xs font-semibold mt-1 hover:underline transition-colors"
          >
            Get directions <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </section>
    </>
  )
}
