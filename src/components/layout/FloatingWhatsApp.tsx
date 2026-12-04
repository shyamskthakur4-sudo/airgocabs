import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, ArrowUpRight } from 'lucide-react';
import { useStoreSettings } from '../../lib/store';
import { buildGeneralWhatsAppUrl } from '../../lib/whatsapp';

export const FloatingWhatsApp: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const settings = useStoreSettings();
  const location = useLocation();
  const isBookingPage = location.pathname === '/book';

  const prompts = [
    'Car availability at Indore Airport today',
    'Self-Drive SUV rental for 3 days',
    'Chauffeur car for Ujjain Mahakal trip',
  ];

  return (
    <div
      className={`fixed right-4 sm:bottom-6 sm:right-6 z-30 select-none ${
        isBookingPage ? 'bottom-24' : 'bottom-4'
      }`}
    >
      {isOpen && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-[#FFFFFF] border border-black/[0.08] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.14)] rounded-3xl overflow-hidden text-left">
          <div className="bg-[#0B0C0E] text-white px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-display font-semibold tracking-tight text-white">
                AIRGOCABS Concierge
              </div>
              <div className="text-[11px] text-[#8E8E93] tabular-nums">
                {settings.primaryPhone} &middot; Replies in ~2 mins
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              aria-label="Close concierge menu"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-4 space-y-3 bg-[#F5F5F7] text-xs">
            <p className="text-[#6E6E73] leading-relaxed">
              How can we assist your journey across Indore or Madhya Pradesh today?
            </p>

            <div className="space-y-1.5">
              {prompts.map((p, idx) => (
                <a
                  key={idx}
                  href={buildGeneralWhatsAppUrl(p)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-3.5 py-2.5 rounded-2xl bg-[#FFFFFF] border border-black/[0.08] hover:border-black/[0.2] text-[#0B0C0E] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{p}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
                  </div>
                </a>
              ))}
            </div>

            <a
              href={buildGeneralWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#0B0C0E] hover:bg-[#1D1F24] text-white py-3 px-4 rounded-full font-medium transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Start WhatsApp Conversation</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 bg-[#0B0C0E] hover:bg-[#1D1F24] text-white px-4 py-3 rounded-full shadow-[0_20px_48px_-12px_rgba(0,0,0,0.25)] transition-all duration-300 ease-apple"
        aria-label="Open WhatsApp Concierge"
      >
        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
        <MessageSquare className="w-4 h-4 text-white" />
        <span className="hidden sm:inline text-xs font-medium">
          {isOpen ? 'Close' : 'Concierge'}
        </span>
      </button>
    </div>
  );
};
