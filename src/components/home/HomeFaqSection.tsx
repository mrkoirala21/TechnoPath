import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  HelpCircle,
  ArrowRight,
  PhoneCall,
  CheckCircle2,
  Server,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { SERVICES_LIST, COMPANY_INFO } from '../../data/companyData';

interface InfrastructureFaqItem {
  question: string;
  answer: string;
  category: 'Networking & Cabling' | 'Servers & Power' | 'Support & SLAs';
}

interface HomeFaqSectionProps {
  onOpenQuoteModal: (service?: string) => void;
}

const INFRASTRUCTURE_FAQS: InfrastructureFaqItem[] = [
  ...(SERVICES_LIST.find((s) => s.id === 'it-infrastructure')?.faqs || []).map((faq, index) => ({
    ...faq,
    category: (index === 0 || index === 4
      ? 'Support & SLAs'
      : index === 3
        ? 'Servers & Power'
        : 'Networking & Cabling') as InfrastructureFaqItem['category'],
  })),
  {
    question: 'Do you design high-density Wi-Fi networks for campuses, hotels, and multi-floor offices?',
    answer:
      'Yes. We perform on-site RF spectrum surveys and deploy controller-managed Wi-Fi 6 access points (Ubiquiti UniFi & MikroTik) with isolated guest/staff VLANs, seamless roaming across floors, and fair-share bandwidth limits.',
    category: 'Networking & Cabling',
  },
  {
    question: 'Can you upgrade legacy physical servers to virtualized high-availability clusters?',
    answer:
      'Yes. We migrate aging bare-metal servers onto Dell PowerEdge or HPE hypervisors running VMware ESXi or Proxmox VE with RAID redundancy, live failover, and automated encrypted off-site backups.',
    category: 'Servers & Power',
  },
];

export const HomeFaqSection: React.FC<HomeFaqSectionProps> = ({ onOpenQuoteModal }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Networking & Cabling', 'Servers & Power', 'Support & SLAs'];

  const visibleFaqs =
    selectedCategory === 'All'
      ? INFRASTRUCTURE_FAQS
      : INFRASTRUCTURE_FAQS.filter((item) => item.category === selectedCategory);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setOpenIndex(0);
  };

  return (
    <section className="py-20 bg-white border-b border-neutral-200" id="infrastructure-faq">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Sticky Summary Column */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F4510B]">
              <HelpCircle className="w-4 h-4" />
              <span>IT Infrastructure FAQs</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 leading-tight">
              Common Questions About Our Infrastructure Services
            </h2>

            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Clear technical answers covering optical fiber cabling, enterprise server racks, UPS power backup, and rapid on-site support across Bharatpur, Chitwan, and pan-Nepal.
            </p>

            {/* Quick Category Filter */}
            <div className="flex flex-wrap gap-2 pt-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                    selectedCategory === cat
                      ? 'bg-[#202329] text-white border-[#202329] shadow-xs'
                      : 'bg-[#F4F5F7] text-neutral-700 border-neutral-200 hover:border-[#F4510B]/40 hover:text-[#F4510B]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Key SLA Highlights Card */}
            <div className="p-6 rounded-2xl bg-[#202329] text-white space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center border-b border-neutral-800 pb-4">
                <div>
                  <Server className="w-4 h-4 text-[#F4510B] mx-auto mb-1" />
                  <div className="text-sm font-extrabold">TIA-568</div>
                  <div className="text-[10px] text-neutral-400">Cabling Std</div>
                </div>
                <div>
                  <ShieldCheck className="w-4 h-4 text-[#F4510B] mx-auto mb-1" />
                  <div className="text-sm font-extrabold">99.98%</div>
                  <div className="text-[10px] text-neutral-400">Uptime SLA</div>
                </div>
                <div>
                  <Clock className="w-4 h-4 text-[#F4510B] mx-auto mb-1" />
                  <div className="text-sm font-extrabold">2-Hour</div>
                  <div className="text-[10px] text-neutral-400">Site Dispatch</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenQuoteModal('IT Infrastructure Site Audit')}
                  className="px-4 py-2.5 bg-[#F4510B] hover:bg-[#DC4607] text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                >
                  <span>Book Site Survey</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={`tel:${COMPANY_INFO.phoneTel}`}
                  className="text-xs font-semibold text-neutral-300 hover:text-white flex items-center gap-1.5"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#F4510B]" />
                  <span>{COMPANY_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Collapsible Accordion Column */}
          <div className="lg:col-span-7 space-y-3">
            {visibleFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const numLabel = idx < 9 ? `0${idx + 1}` : `${idx + 1}`;

              return (
                <div
                  key={`${faq.category}-${faq.question}`}
                  className={`rounded-2xl border transition-all duration-200 ${
                    isOpen
                      ? 'bg-white border-[#F4510B]/40 shadow-md'
                      : 'bg-[#F4F5F7] border-neutral-200 hover:bg-white hover:border-neutral-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 sm:px-6 sm:py-5 text-left flex items-start justify-between gap-4 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4510B] group"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg shrink-0 mt-0.5 transition-colors ${
                          isOpen
                            ? 'bg-[#F4510B] text-white'
                            : 'bg-neutral-200/80 text-neutral-700 group-hover:bg-neutral-300'
                        }`}
                      >
                        {numLabel}
                      </span>
                      <div>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
                          {faq.category}
                        </span>
                        <span className="text-sm sm:text-base font-bold text-neutral-900 group-hover:text-[#F4510B] transition-colors leading-snug block">
                          {faq.question}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`p-1.5 rounded-lg shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen
                          ? 'rotate-180 bg-[#F4510B]/10 text-[#F4510B]'
                          : 'text-neutral-400 group-hover:text-neutral-700'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-3 border-t border-neutral-100 ml-11 sm:ml-12">
                      <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                        {faq.answer}
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Verified Techno Path Engineering Standard</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-4 flex items-center justify-between text-xs text-neutral-500 px-2">
              <span>Want complete technical specifications for switches, racks, and cabling?</span>
              <Link
                to="/services/it-infrastructure"
                className="font-bold text-[#F4510B] hover:underline flex items-center gap-1 shrink-0"
              >
                <span>Full Infrastructure Specs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
