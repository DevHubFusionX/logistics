import { Link } from 'react-router-dom'

/**
 * PageCTA — uniform bottom-of-page CTA used across all public pages.
 *
 * Props:
 *  eyebrow    {string}   — small uppercase label above headline
 *  headline   {string}   — main heading (supports \n for desktop line breaks)
 *  body       {string}   — supporting paragraph
 *  onBookDemo {function} — opens the ScheduleDemoModal
 */
export default function PageCTA({ eyebrow = 'Get Started', headline, body, onBookDemo }) {
  const lines = headline ? headline.split('\n') : []

  return (
    <section className="py-10 sm:py-16 border-t border-slate-100 bg-white">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-10">
        <div className="bg-[#0056B8] rounded-lg sm:rounded-xl px-5 py-7 sm:px-10 sm:py-11 lg:px-14 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center relative overflow-hidden">

          {/* Dot grid texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.07]"
            style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          />

          {/* Left: headline */}
          <div className="lg:col-span-7 relative z-10 text-left">
            <span className="text-[10px] font-semibold tracking-[0.18em] text-blue-200 block mb-2 sm:mb-3 uppercase font-body-unique">
              {eyebrow}
            </span>
            <h2 className="font-heading-unique font-semibold text-lg sm:text-2xl lg:text-[28px] text-white leading-snug tracking-tight">
              {lines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < lines.length - 1 && (
                    <>
                      <span className="sm:hidden"> </span>
                      <br className="hidden sm:inline" />
                    </>
                  )}
                </span>
              ))}
            </h2>
          </div>

          {/* Right: body + buttons */}
          <div className="lg:col-span-5 flex flex-col gap-4 sm:gap-5 items-start lg:items-end relative z-10 w-full">
            <p className="font-body-unique text-blue-100/90 text-xs sm:text-sm font-normal leading-relaxed max-w-md text-left lg:text-right">
              {body}
            </p>
            <div className="flex flex-row flex-wrap gap-2.5 sm:gap-3 w-full sm:w-auto">
              <button
                onClick={onBookDemo}
                className="flex-1 sm:flex-initial text-center justify-center font-body-unique px-5 sm:px-6 py-2.5 bg-white text-[#0056B8] hover:bg-blue-50 active:scale-[0.98] font-semibold text-xs sm:text-sm rounded-lg transition-all cursor-pointer shadow-sm whitespace-nowrap"
              >
                Book a Demo
              </button>
              <Link
                to="/contact"
                className="flex-1 sm:flex-initial text-center justify-center font-body-unique px-5 sm:px-6 py-2.5 border border-white/25 text-white font-semibold text-xs sm:text-sm rounded-lg hover:bg-white/10 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                Speak to Dara
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}
