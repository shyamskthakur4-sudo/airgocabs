import React from 'react';
import { Link } from 'react-router-dom';
import { useStoreSettings } from '../../lib/store';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const settings = useStoreSettings();

  return (
    <footer className="bg-[#0B0C0E] text-[#F5F5F7] pt-16 pb-12 border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-14 border-b border-white/[0.08]">
          {/* Col 1: Wordmark & Summary */}
          <div className="lg:col-span-2 space-y-5">
            <div className="font-display font-semibold text-base tracking-[0.14em] uppercase text-white">
              AIRGOCABS
            </div>

            <p className="text-xs text-[#8E8E93] leading-relaxed max-w-sm">
              Curated self-drive car rentals and executive chauffeur mobility across Indore, Devi Ahilya Bai Holkar Airport (IDR Terminal 1 Bay 4), and Madhya Pradesh.
            </p>

            <div className="text-xs text-[#6E6E73] space-y-1">
              <div>Devi Ahilya Bai Holkar Airport (IDR) &middot; Bay 4</div>
              <div>Vijay Nagar &amp; Super Corridor, Indore</div>
            </div>
          </div>

          {/* Col 2: Mobility */}
          <div className="space-y-4">
            <h4 className="font-display text-xs uppercase tracking-[0.06em] text-white font-medium">
              Services
            </h4>
            <ul className="space-y-2.5 text-xs text-[#8E8E93]">
              <li>
                <Link to="/self-drive" className="hover:text-white transition-colors">
                  Self-Drive Rentals
                </Link>
              </li>
              <li>
                <Link to="/with-driver" className="hover:text-white transition-colors">
                  Chauffeur Service
                </Link>
              </li>
              <li>
                <Link to="/airport-transfer" className="hover:text-white transition-colors">
                  Airport Handover (IDR)
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-white transition-colors text-white">
                  Book Online
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Fleet */}
          <div className="space-y-4">
            <h4 className="font-display text-xs uppercase tracking-[0.06em] text-white font-medium">
              Fleet
            </h4>
            <ul className="space-y-2.5 text-xs text-[#8E8E93]">
              <li>
                <Link to="/fleet?category=SUV" className="hover:text-white transition-colors">
                  SUVs
                </Link>
              </li>
              <li>
                <Link to="/fleet?category=Sedan" className="hover:text-white transition-colors">
                  Sedans
                </Link>
              </li>
              <li>
                <Link to="/fleet?category=Hatchback" className="hover:text-white transition-colors">
                  Hatchbacks
                </Link>
              </li>
              <li>
                <Link to="/fleet" className="hover:text-white transition-colors">
                  Full Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Concierge */}
          <div className="space-y-4">
            <h4 className="font-display text-xs uppercase tracking-[0.06em] text-white font-medium">
              Concierge
            </h4>
            <ul className="space-y-3 text-xs text-[#8E8E93]">
              <li>
                <span className="block text-[#6E6E73] text-[10px] uppercase">24/7 Hotline</span>
                <a
                  href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
                  className="text-white hover:opacity-75 transition-opacity font-medium tabular-nums"
                >
                  {settings.primaryPhone}
                </a>
              </li>
              <li>
                <span className="block text-[#6E6E73] text-[10px] uppercase">WhatsApp</span>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:opacity-75 transition-opacity tabular-nums"
                >
                  +91 {settings.whatsappNumber.slice(2)}
                </a>
              </li>
              <li>
                <span className="block text-[#6E6E73] text-[10px] uppercase">Email</span>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-white hover:opacity-75 transition-opacity break-all"
                >
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#6E6E73] gap-4">
          <p className="tabular-nums">
            &copy; {currentYear} {settings.brandName}. Indore, Madhya Pradesh, India.
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms
            </Link>
            <Link to="/privacy" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link to="/cancellation" className="hover:text-white transition-colors">
              Cancellation
            </Link>
            <Link to="/faq" className="hover:text-white transition-colors">
              FAQ
            </Link>
            <Link to="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
