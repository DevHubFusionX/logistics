import { useState } from 'react'
import { Calculator, Truck, MapPin, AlertCircle, CheckCircle, Mail, Building2, Check, Loader2 } from 'lucide-react'
import { bookingService } from '@/features/booking'
import { NIGERIAN_CITIES } from '@/constants/cities'
import { submitLeadToSheet } from '@/services/newsletterService'

// Offline fallback corridor rates (from Lagos hub, base 5-ton reefer in NGN)
// Used automatically when the backend pricing API is offline/unavailable.
const CORRIDOR_BASE_5T = {
    Lagos: 185000,
    Ibadan: 295000,
    'Benin City': 480000,
    Warri: 560000,
    Onitsha: 650000,
    Enugu: 740000,
    'Port Harcourt': 850000,
    Abuja: 980000,
    Kano: 1350000,
}

function estimateOfflineColdChainRate(destination, tonsInput) {
    const tons = Math.max(1, parseFloat(tonsInput) || 5)
    const base5T = CORRIDOR_BASE_5T[destination] || 650000

    let multiplier = 1
    if (tons <= 5) {
        multiplier = 1
    } else if (tons <= 10) {
        multiplier = 1.38
    } else if (tons <= 15) {
        multiplier = 1.72
    } else {
        // Up to 30T heavy-duty reefer scaling
        multiplier = 1.72 + Math.min(tons - 15, 20) * 0.048
    }

    return Math.round((base5T * multiplier) / 5000) * 5000
}

export default function PriceCalculator() {
    const [city, setCity] = useState('')
    const [truckSize, setTruckSize] = useState('')
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Quote email capture state
    const [quoteEmail, setQuoteEmail] = useState('')
    const [quoteCompany, setQuoteCompany] = useState('')
    const [quoteStatus, setQuoteStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'error'
    const [quoteError, setQuoteError] = useState('')

    const handleCalculate = async (e) => {
        e.preventDefault()
        if (!city || !truckSize) return

        setLoading(true)
        setError(null)
        setResult(null)
        setQuoteStatus('idle')
        setQuoteError('')

        try {
            const response = await bookingService.getPrices(city, truckSize, false)
            const apiBody = response.data
            if (apiBody && apiBody.error) {
                throw new Error(apiBody.message || 'API price unavailable')
            } else if (apiBody?.data?.price) {
                setResult(apiBody.data)
            } else if (apiBody?.price) {
                setResult(apiBody)
            } else {
                setResult({ price: estimateOfflineColdChainRate(city, truckSize) })
            }
        } catch {
            // Graceful fallback when backend server is not active
            setResult({ price: estimateOfflineColdChainRate(city, truckSize) })
        } finally {
            setLoading(false)
        }
    }

    const handleSendQuote = async (e) => {
        e.preventDefault()
        if (!quoteEmail.trim() || !result || quoteStatus === 'sending') return

        setQuoteStatus('sending')
        setQuoteError('')

        try {
            await submitLeadToSheet({
                inquiryType: 'Price Quote',
                email: quoteEmail,
                company: quoteCompany,
                subject: `Lagos → ${city} (${truckSize}-Ton Reefer)`,
                details: [
                    `Destination Corridor: ${city}`,
                    `Truck Capacity: ${truckSize} Tons`,
                    `Estimated Rate: ₦${result.price?.toLocaleString()}`,
                ].join('\n'),
                newsletterOptIn: true,
                source: 'Booking Calculator',
            })
            setQuoteStatus('sent')
            setQuoteEmail('')
            setQuoteCompany('')
        } catch (err) {
            setQuoteStatus('error')
            setQuoteError(err?.message || 'Could not send quote. Please try again.')
        }
    }

    return (
        <div className="bg-white rounded-2xl shadow-md border border-slate-200/90 p-6 sm:p-7 max-w-lg w-full">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 bg-blue-50 rounded-xl">
                    <Calculator className="w-6 h-6 text-[#0056B8]" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Price Calculator</h2>
                    <p className="text-xs sm:text-sm text-slate-500">Select destination & tonnage for an instant estimate</p>
                </div>
            </div>

            <form onSubmit={handleCalculate} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Destination City
                    </label>
                    <div className="relative">
                        <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                        <select
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 bg-slate-50/60 rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-[#0056B8] outline-none appearance-none cursor-pointer"
                            required
                        >
                            <option value="">Select destination city</option>
                            {NIGERIAN_CITIES.map(c => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Truck Capacity (Tons)
                    </label>
                    <div className="relative">
                        <Truck className="absolute left-3.5 top-3 w-4 h-4 text-slate-400 pointer-events-none" />
                        <select
                            value={truckSize}
                            onChange={(e) => setTruckSize(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 bg-slate-50/60 rounded-xl text-sm text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-[#0056B8] outline-none appearance-none cursor-pointer"
                            required
                        >
                            <option value="">Select truck size</option>
                            <option value="5">5-Ton Reefer (Intra-city / Regional)</option>
                            <option value="10">10-Ton Reefer (Commercial Haulage)</option>
                            <option value="15">15-Ton Multi-Zone Reefer</option>
                            <option value="30">30-Ton Heavy-Duty Trailer</option>
                        </select>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading || !city || !truckSize}
                    className="w-full bg-[#0056B8] text-white py-3 rounded-xl text-sm font-bold hover:bg-[#004799] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                    {loading ? (
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        'Calculate Instant Rate'
                    )}
                </button>
            </form>

            {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-xl flex items-start gap-2 text-sm">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p>{error}</p>
                </div>
            )}

            {result && (
                <div className="mt-6 space-y-4">
                    <div className="p-4 sm:p-5 bg-emerald-50/80 rounded-xl border border-emerald-200/80">
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                                    Estimated Haulage Rate
                                </h3>
                            </div>
                            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                                {truckSize}T • {city}
                            </span>
                        </div>
                        <p className="text-3xl font-extrabold text-emerald-800">
                            ₦{result.price?.toLocaleString()}
                        </p>
                        <p className="text-xs text-emerald-700/80 mt-1">
                            Includes IoT ±0.1°C temperature telemetry. Final contract rate depends on exact pickup/dropoff address.
                        </p>
                    </div>

                    {/* Email Quote & Lead Capture */}
                    {quoteStatus === 'sent' ? (
                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-[#0056B8] text-white flex items-center justify-center flex-shrink-0">
                                <Check className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-900">Quote logged for dispatch!</p>
                                <p className="text-xs text-slate-600">
                                    Our cold-chain desk has received your route estimate and will follow up shortly.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSendQuote}
                            className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3"
                        >
                            <div>
                                <p className="text-xs font-bold text-slate-800">
                                    Lock this rate or get a formal quote via email
                                </p>
                                <p className="text-[11px] text-slate-500">
                                    Drop your business email and our dispatch team will send your formal breakdown.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <div className="relative">
                                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                                    <input
                                        type="email"
                                        required
                                        value={quoteEmail}
                                        onChange={(e) => {
                                            setQuoteEmail(e.target.value)
                                            if (quoteStatus === 'error') setQuoteStatus('idle')
                                        }}
                                        placeholder="Work email address*"
                                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#0056B8]"
                                    />
                                </div>
                                <div className="relative">
                                    <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        value={quoteCompany}
                                        onChange={(e) => setQuoteCompany(e.target.value)}
                                        placeholder="Company name (optional)"
                                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-[#0056B8]"
                                    />
                                </div>
                            </div>

                            {quoteStatus === 'error' && (
                                <p className="text-xs text-red-600">{quoteError}</p>
                            )}

                            <button
                                type="submit"
                                disabled={quoteStatus === 'sending'}
                                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-[#0056B8] text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                                {quoteStatus === 'sending' ? (
                                    <>
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        Sending Quote Request…
                                    </>
                                ) : (
                                    'Email Me This Quote'
                                )}
                            </button>
                        </form>
                    )}
                </div>
            )}
        </div>
    )
}
