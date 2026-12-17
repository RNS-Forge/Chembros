'use client'

import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, FileText, Mail, MapPin, ShieldCheck } from 'lucide-react'
import NavBar from '../components/NavBar'
import Footer from '../components/Footer'

interface TermsSubBlock {
  heading?: string
  paragraphs?: string[]
  bullets?: string[]
}

interface TermsSection {
  id: string
  num: string
  shortLabel: string
  title: string
  paragraphs?: string[]
  bullets?: string[]
  trailingParagraphs?: string[]
  subBlocks?: TermsSubBlock[]
}

const TERMS_SECTIONS: TermsSection[] = [
  {
    id: 'introduction',
    num: '01',
    shortLabel: 'Introduction',
    title: '1. Introduction',
    paragraphs: [
      'Welcome to CHEM BROS.',
      'This website is owned and operated by Chemical Brothers Perfumery LLP, operating under the brand name CHEM BROS ("Company", "we", "our" or "us").',
      'By accessing our website, browsing our products or placing an order, you agree to be bound by these Terms & Conditions.',
      'If you do not agree with these terms, please refrain from using our website or purchasing our products.',
    ],
  },
  {
    id: 'eligibility',
    num: '02',
    shortLabel: 'Eligibility',
    title: '2. Eligibility',
    paragraphs: ['By using this website, you confirm that:'],
    bullets: [
      'You are at least 18 years of age, or accessing the website under the supervision of a parent or legal guardian.',
      'The information provided by you during checkout is accurate and complete.',
      'You are legally capable of entering into a binding agreement under applicable Indian laws.',
    ],
  },
  {
    id: 'products',
    num: '03',
    shortLabel: 'Products',
    title: '3. Products & Descriptions',
    paragraphs: [
      'CHEM BROS creates and sells premium fragrances, perfumes and related products.',
      'We make every reasonable effort to ensure that product descriptions, photographs, prices and other information displayed on our website are accurate.',
      'However:',
    ],
    bullets: [
      'Actual product colours and packaging may vary slightly due to photography, lighting and screen settings.',
      'Fragrance perception can vary between individuals depending on skin chemistry, environment and personal sensitivity.',
      'Minor variations in fragrance appearance or natural ingredient characteristics may occur.',
      'Product images are representative and may not always reflect minor packaging updates.',
    ],
    trailingParagraphs: ['Such variations do not automatically constitute a product defect.'],
  },
  {
    id: 'pricing',
    num: '04',
    shortLabel: 'Pricing',
    title: '4. Pricing & Payments',
    bullets: [
      'All prices displayed on our website are in Indian Rupees (INR).',
      'Prices are inclusive of applicable taxes unless expressly stated otherwise.',
      'Shipping or other applicable charges will be displayed during checkout.',
      'We reserve the right to revise product prices without prior notice.',
      'The price applicable to an order will be the price displayed at the time of successful purchase.',
      'Payments must be completed through the payment methods made available on our website.',
    ],
    trailingParagraphs: [
      'An order confirmation does not prevent us from contacting you if there is a genuine pricing, inventory or payment-processing error.',
    ],
  },
  {
    id: 'cancellations',
    num: '05',
    shortLabel: 'Orders',
    title: '5. Order Confirmation & Cancellation',
    paragraphs: [
      'Once an order is successfully placed, you will receive an order confirmation through the contact details provided during checkout.',
      'CHEM BROS reserves the right to cancel an order in circumstances including:',
    ],
    bullets: [
      'Product unavailability.',
      'Suspected fraudulent transactions.',
      'Incorrect pricing or listing errors.',
      'Incomplete or inaccurate delivery information.',
      'Other legitimate operational or legal reasons.',
    ],
    trailingParagraphs: [
      'If an order is cancelled by us after payment has been received, the eligible amount will be refunded through the applicable payment method.',
      'Customers may request cancellation before the order has been dispatched by contacting our customer support team.',
      'Once an order has been dispatched, cancellation may no longer be possible.',
    ],
  },
  {
    id: 'shipping',
    num: '06',
    shortLabel: 'Shipping',
    title: '6. Shipping & Delivery',
    paragraphs: ['We currently offer shipping within serviceable locations in India.'],
    bullets: [
      'Orders are processed within the timelines communicated on the website or at checkout.',
      'Estimated delivery dates are indicative and may vary depending on the courier partner, location, weather conditions and other circumstances.',
      'CHEM BROS is not responsible for delays caused by courier companies, transport disruptions, natural disasters or circumstances beyond our reasonable control.',
      'Customers are responsible for providing accurate shipping addresses, phone numbers and other delivery information.',
      'Additional charges arising from incorrect addresses, failed delivery attempts or customer-requested re-shipping may be applicable.',
    ],
    trailingParagraphs: [
      'Customers should inspect the package upon delivery and report visible transit damage promptly.',
    ],
  },
  {
    id: 'returns',
    num: '07',
    shortLabel: 'Returns',
    title: '7. Returns, Refunds & Exchanges',
    paragraphs: [
      'Due to the personal-care and fragrance nature of our products, we follow a restricted return and exchange policy.',
    ],
    subBlocks: [
      {
        heading: 'Change of mind:',
        paragraphs: [
          'Perfumes and fragrance products that have been opened, sprayed, used, unsealed or tampered with are not eligible for return or exchange simply because the customer dislikes the fragrance or changes their mind.',
          'Eligible unused, unopened and sealed products may be considered for return requests made within 7 days of delivery, subject to inspection and approval.',
        ],
      },
      {
        heading: 'Damaged, defective or incorrect products:',
        paragraphs: ['If you receive:'],
        bullets: [
          'A damaged product.',
          'A leaking or broken bottle.',
          'An incorrect product.',
          'A product with a manufacturing defect.',
        ],
      },
      {
        paragraphs: [
          'Please contact us within 48 hours of delivery, providing your order number, photographs and an unboxing video wherever available.',
          'We will review the complaint and, where justified, arrange a replacement, refund or other appropriate resolution.',
          'The absence of an unboxing video will not automatically invalidate a genuine consumer complaint.',
          'Nothing in this policy limits any rights available to consumers under applicable Indian law.',
        ],
      },
      {
        heading: 'Refund processing:',
        paragraphs: [
          'Approved refunds will be processed through the original payment method wherever possible. Actual credit timelines may depend on the payment provider or bank.',
        ],
      },
    ],
  },
  {
    id: 'limited-editions',
    num: '08',
    shortLabel: 'Pre-Orders',
    title: '8. Limited Editions & Pre-Orders',
    paragraphs: [
      'Certain CHEM BROS releases may be offered as limited-edition products, advance bookings or pre-orders.',
      'For such products:',
    ],
    bullets: [
      'Production quantities may be limited.',
      'Estimated dispatch dates will be communicated during the booking process.',
      'Pre-order purchases may involve a waiting period before dispatch.',
      'Customers will be notified of material changes to expected dispatch timelines.',
      'If CHEM BROS is unable to fulfil a confirmed and paid order, the customer will be offered an appropriate refund.',
    ],
    trailingParagraphs: [
      'Any product-specific booking terms, dispatch schedules or promotional conditions displayed at the time of purchase will apply in addition to these general terms.',
    ],
  },
  {
    id: 'safety',
    num: '09',
    shortLabel: 'Safety',
    title: '9. Product Use & Safety',
    paragraphs: [
      'Our fragrances are intended for external use only.',
      'Customers should:',
    ],
    bullets: [
      "Follow the product's usage instructions.",
      'Avoid contact with eyes and broken or irritated skin.',
      'Discontinue use if irritation or an allergic reaction occurs.',
      'Keep products away from children and pets.',
      'Keep fragrances away from heat, sparks and open flames.',
      'Store products in a cool, dry place away from direct sunlight.',
    ],
    trailingParagraphs: [
      'Customers with known fragrance sensitivities should review product information and exercise appropriate caution before use.',
      'CHEM BROS shall not be responsible for misuse, improper storage or failure to follow product instructions, subject to applicable law.',
    ],
  },
  {
    id: 'intellectual-property',
    num: '10',
    shortLabel: 'IP Rights',
    title: '10. Intellectual Property',
    paragraphs: ['All content on this website, including but not limited to:'],
    bullets: [
      'CHEM BROS name and logo.',
      'CB monogram and brand identity.',
      'Product names and descriptions.',
      'Photographs and visual artwork.',
      'Packaging designs.',
      'Marketing content and website graphics.',
    ],
    trailingParagraphs: [
      'is owned by or licensed to Chemical Brothers Perfumery LLP and is protected under applicable intellectual property laws.',
      'No content may be copied, reproduced, modified, distributed, commercially exploited or used without prior written permission.',
    ],
  },
  {
    id: 'website-usage',
    num: '11',
    shortLabel: 'Website Use',
    title: '11. Website Usage',
    paragraphs: ['You agree not to:'],
    bullets: [
      'Use this website for unlawful purposes.',
      'Attempt to interfere with website operations or security.',
      'Upload malicious code or harmful material.',
      'Use automated systems to extract website content without permission.',
      'Misrepresent your identity or provide fraudulent information.',
      'Infringe upon the intellectual property rights of CHEM BROS or third parties.',
    ],
    trailingParagraphs: [
      'We reserve the right to restrict access to users engaging in unlawful or abusive activities.',
    ],
  },
  {
    id: 'third-party',
    num: '12',
    shortLabel: 'Third Parties',
    title: '12. Third-Party Services',
    paragraphs: [
      'Our website may use third-party service providers, including payment gateways, logistics companies and analytics services.',
      'These services may operate under their own terms, conditions and privacy policies.',
      'CHEM BROS is not responsible for independent third-party website content or services, except to the extent required under applicable law.',
    ],
  },
  {
    id: 'liability',
    num: '13',
    shortLabel: 'Liability',
    title: '13. Limitation of Liability',
    paragraphs: [
      'To the extent permitted by applicable law, CHEM BROS shall not be liable for indirect or consequential losses arising from the use of this website or products purchased through it.',
      'Nothing in these terms excludes or restricts liability that cannot legally be excluded or restricted, including applicable statutory consumer rights.',
    ],
  },
  {
    id: 'force-majeure',
    num: '14',
    shortLabel: 'Force Majeure',
    title: '14. Force Majeure',
    paragraphs: [
      'CHEM BROS shall not be held responsible for delays or failure to perform obligations caused by circumstances beyond reasonable control, including natural disasters, government restrictions, strikes, transport disruptions, pandemics, fire or other unforeseen events.',
      'We will make reasonable efforts to minimise disruption and communicate material delays.',
    ],
  },
  {
    id: 'privacy',
    num: '15',
    shortLabel: 'Privacy',
    title: '15. Privacy & Personal Information',
    paragraphs: [
      'We may collect and process personal information such as names, contact details, delivery addresses and transaction information to:',
    ],
    bullets: [
      'Process and fulfil orders.',
      'Coordinate shipping and delivery.',
      'Provide customer support.',
      'Communicate order updates.',
      'Meet legal and regulatory obligations.',
    ],
    trailingParagraphs: [
      'Personal information will be handled in accordance with our Privacy Policy and applicable Indian data protection laws.',
      'Marketing communications will be subject to applicable consent requirements and customer preferences.',
    ],
  },
  {
    id: 'governing-law',
    num: '16',
    shortLabel: 'Law',
    title: '16. Governing Law & Jurisdiction',
    paragraphs: [
      'These Terms & Conditions shall be governed by and interpreted in accordance with the laws of India.',
      'Subject to applicable consumer protection laws and the jurisdiction of competent consumer commissions, disputes arising from these terms shall be subject to the jurisdiction of the competent courts in Chennai, Tamil Nadu.',
    ],
  },
  {
    id: 'changes',
    num: '17',
    shortLabel: 'Updates',
    title: '17. Changes to These Terms',
    paragraphs: [
      'CHEM BROS reserves the right to update or modify these Terms & Conditions from time to time.',
      'Updated terms will be published on this page with a revised effective date.',
      'Continued use of the website after publication of changes constitutes acceptance of the updated terms, to the extent permitted by law.',
    ],
  },
  {
    id: 'contact-info',
    num: '18',
    shortLabel: 'Contact',
    title: '18. Contact Information',
    paragraphs: [
      'For questions, complaints, order-related concerns or assistance, please contact:',
      'CHEM BROS — Operated by Chemical Brothers Perfumery LLP',
    ],
    bullets: [
      'Email: connect@thechemicalbrothers.in',
      'Website: https://thechemicalbrothers.in',
      'Instagram: @chembrosmadurai',
      'Registered Office Address: B12H avm asta, Kanikapuram Ottagapalayam Vadapalani 600026',
    ],
    trailingParagraphs: [
      'We aim to acknowledge consumer grievances within 48 hours and resolve them within the applicable statutory timeline, ordinarily one month from receipt.',
    ],
  },
]

export default function TermsConditionsPage() {
  const [activeTab, setActiveTab] = useState<string>('introduction')

  const scrollToSection = (id: string) => {
    setActiveTab(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="w-full min-h-screen bg-white text-black flex flex-col justify-between overflow-x-clip">
      <NavBar />

      <main className="w-full flex-1 pt-28 sm:pt-36 pb-16 sm:pb-24 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="w-full max-w-[1583px] mx-auto space-y-10 sm:space-y-12">
          {/* Editorial Header */}
          <header className="max-w-4xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF9F6] border border-black/[0.08] text-[11px] font-mono tracking-[0.22em] uppercase text-black/70">
              <FileText className="w-3.5 h-3.5 text-black" aria-hidden="true" />
              <span>LEGAL FRAMEWORK · LAST UPDATED: 17 DECEMBER 2026</span>
            </div>

            <h1
              className="font-['Montserrat',sans-serif] font-semibold uppercase tracking-tight text-black [text-wrap:balance]"
              style={{
                fontSize: 'clamp(1.85rem, 1.3rem + 2vw, 3.25rem)',
                lineHeight: 1.06,
              }}
            >
              Terms &amp; Conditions
            </h1>

            <p className="text-sm sm:text-base text-neutral-600 font-normal leading-relaxed max-w-[60ch] [text-wrap:pretty]">
              <strong className="font-semibold text-black">CHEM BROS</strong> · Operated by Chemical Brothers Perfumery LLP
            </p>
          </header>

          {/* 3-Card Summary Row matching PrivacyPolicy / FaqsPage */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 sm:p-7 rounded-[26px] bg-[#FAF9F6] border border-black/[0.08] flex flex-col justify-between shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center mb-5">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono tracking-widest uppercase text-black/45 block">
                  ENTITY &amp; JURISDICTION
                </span>
                <h2 className="font-['Montserrat',sans-serif] text-sm sm:text-base font-semibold uppercase tracking-tight text-black">
                  Chemical Brothers Perfumery LLP
                </h2>
                <p className="text-xs text-neutral-600 font-normal leading-relaxed pt-1">
                  Governed by the laws of India with competent courts in Chennai, Tamil Nadu.
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-7 rounded-[26px] bg-[#FAF9F6] border border-black/[0.08] flex flex-col justify-between shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center mb-5">
                <MapPin className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono tracking-widest uppercase text-black/45 block">
                  REGISTERED OFFICE
                </span>
                <h2 className="font-['Montserrat',sans-serif] text-sm sm:text-base font-semibold uppercase tracking-tight text-black">
                  Vadapalani, Chennai 600026
                </h2>
                <p className="text-xs text-neutral-600 font-normal leading-relaxed pt-1">
                  B12H avm asta, Kanikapuram Ottagapalayam Vadapalani 600026.
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-7 rounded-[26px] bg-[#FAF9F6] border border-black/[0.08] flex flex-col justify-between shadow-xs">
              <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center mb-5">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono tracking-widest uppercase text-black/45 block">
                  GRIEVANCE REDRESSAL
                </span>
                <h2 className="font-['Montserrat',sans-serif] text-sm sm:text-base font-semibold uppercase tracking-tight text-black">
                  48-Hour Acknowledgement
                </h2>
                <p className="text-xs text-neutral-600 font-normal leading-relaxed pt-1">
                  Consumer grievances acknowledged within 48 hours and resolved within statutory timelines.
                </p>
              </div>
            </div>
          </div>

          {/* Section Quick Navigation Pills */}
          <nav
            aria-label="Terms sections"
            className="w-full flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar"
          >
            {TERMS_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`px-4 py-2.5 rounded-full text-xs font-mono tracking-wider uppercase whitespace-nowrap transition-colors cursor-pointer flex items-center gap-2 ${
                  activeTab === sec.id
                    ? 'bg-black text-white shadow-sm font-semibold'
                    : 'bg-[#FAF9F6] text-black/75 border border-black/[0.08] hover:border-black/25'
                }`}
              >
                <span className="opacity-50">{sec.num}</span>
                <span>{sec.shortLabel}</span>
              </button>
            ))}
          </nav>

          {/* All 18 Clauses */}
          <div className="flex flex-col gap-5 sm:gap-6 text-left">
            {TERMS_SECTIONS.map((sec) => (
              <article
                key={sec.id}
                id={sec.id}
                className="scroll-mt-28 w-full rounded-[26px] sm:rounded-[32px] bg-[#FAF9F6] border border-black/[0.08] p-6 sm:p-9 lg:p-11"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 sm:gap-8">
                  {/* Left Section Header */}
                  <div className="lg:w-[34%] space-y-2 shrink-0">
                    <span className="inline-block text-xs font-mono tracking-widest text-black/45 uppercase">
                      SECTION // {sec.num}
                    </span>
                    <h2 className="font-['Montserrat',sans-serif] text-lg sm:text-xl font-semibold uppercase tracking-tight text-black leading-snug">
                      {sec.title}
                    </h2>
                  </div>

                  {/* Right Clause Content Card */}
                  <div className="lg:w-[63%] rounded-2xl bg-white border border-black/[0.06] p-5 sm:p-7 space-y-4 shadow-xs text-[0.94rem] leading-[1.7] text-neutral-800">
                    {sec.paragraphs?.map((para, pIdx) => (
                      <p key={`p-${pIdx}`} className="[text-wrap:pretty]">
                        {para}
                      </p>
                    ))}

                    {sec.bullets && sec.bullets.length > 0 && (
                      <ul className="space-y-2.5 pl-1">
                        {sec.bullets.map((bullet, bIdx) => (
                          <li key={`b-${bIdx}`} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rounded-full bg-black shrink-0 mt-2.5"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {sec.trailingParagraphs?.map((para, tIdx) => (
                      <p key={`tp-${tIdx}`} className="[text-wrap:pretty]">
                        {para}
                      </p>
                    ))}

                    {sec.subBlocks?.map((sub, sIdx) => (
                      <div key={`sub-${sIdx}`} className="space-y-2.5 pt-2 border-t border-black/5 first:pt-0 first:border-t-0">
                        {sub.heading && (
                          <h3 className="font-['Montserrat',sans-serif] text-sm font-semibold text-black uppercase tracking-wide">
                            {sub.heading}
                          </h3>
                        )}
                        {sub.paragraphs?.map((sp, spIdx) => (
                          <p key={`sp-${spIdx}`} className="[text-wrap:pretty]">
                            {sp}
                          </p>
                        ))}
                        {sub.bullets && sub.bullets.length > 0 && (
                          <ul className="space-y-2 pl-1">
                            {sub.bullets.map((sb, sbIdx) => (
                              <li key={`sb-${sbIdx}`} className="flex items-start gap-3">
                                <span
                                  aria-hidden="true"
                                  className="w-1.5 h-1.5 rounded-full bg-black shrink-0 mt-2.5"
                                />
                                <span>{sb}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Brand Closer & Contact Callout */}
          <div className="p-7 sm:p-10 rounded-[28px] sm:rounded-[32px] bg-black text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono tracking-[0.24em] text-white/60 uppercase block">
                CHEM BROS · RESPONSIBLE PERFUMERY.
              </span>
              <h2 className="font-['Montserrat',sans-serif] text-xl sm:text-2xl font-semibold uppercase tracking-tight">
                Questions Regarding These Terms?
              </h2>
              <p className="text-xs sm:text-sm text-white/75 max-w-xl leading-relaxed">
                Reach our team through our Contact Us form or write to connect@thechemicalbrothers.in.
              </p>
            </div>

            <Link
              to="/contact"
              className="px-7 py-3.5 rounded-full bg-white hover:bg-neutral-100 active:scale-95 text-black text-xs font-mono uppercase tracking-widest font-semibold transition-all shrink-0 shadow-sm inline-flex items-center gap-2"
            >
              <span>Contact Us</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
