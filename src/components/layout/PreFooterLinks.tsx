import React from 'react';
import { Link } from 'react-router-dom';

export const PreFooterLinks: React.FC = () => {
  return (
    <section className="bg-[#0B0C0E] text-[#8E8E93] py-16 border-t border-white/[0.08] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2 border-b border-white/[0.08] pb-6">
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#8E8E93] block">
            AirGo Cabs &middot; Central India Network
          </span>
          <h3 className="font-display font-semibold text-base sm:text-lg text-white">
            Popular Outstation Cabs &amp; Airport Routes
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <h4 className="font-display font-medium text-xs uppercase tracking-[0.06em] text-white">
              Outstation Routes
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/cabs/indore-to-ujjain" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Indore to Ujjain Cab</span>
                  <span className="tabular-nums text-[#6E6E73]">₹1,499</span>
                </Link>
              </li>
              <li>
                <Link to="/cabs/ujjain-to-indore" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Ujjain to Indore Cab</span>
                  <span className="tabular-nums text-[#6E6E73]">₹1,499</span>
                </Link>
              </li>
              <li>
                <Link to="/cabs/indore-to-bhopal" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Indore to Bhopal Taxi</span>
                  <span className="tabular-nums text-[#6E6E73]">₹2,799</span>
                </Link>
              </li>
              <li>
                <Link to="/cabs/indore-to-omkareshwar" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Indore to Omkareshwar Cab</span>
                  <span className="tabular-nums text-[#6E6E73]">₹2,199</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-medium text-xs uppercase tracking-[0.06em] text-white">
              Malwa Heritage
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/cabs/indore-to-mandav" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Indore to Mandu Cab</span>
                  <span className="tabular-nums text-[#6E6E73]">₹2,499</span>
                </Link>
              </li>
              <li>
                <Link to="/cabs/indore-to-maheshwar" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Indore to Maheshwar Taxi</span>
                  <span className="tabular-nums text-[#6E6E73]">₹2,399</span>
                </Link>
              </li>
              <li>
                <Link to="/cabs/bhopal-to-indore" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Bhopal to Indore Taxi</span>
                  <span className="tabular-nums text-[#6E6E73]">₹2,799</span>
                </Link>
              </li>
              <li>
                <Link to="/cabs/omkareshwar-to-indore" className="hover:text-white transition-colors flex items-center justify-between">
                  <span>Omkareshwar to Indore Cab</span>
                  <span className="tabular-nums text-[#6E6E73]">₹2,199</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-medium text-xs uppercase tracking-[0.06em] text-white">
              Airport Transfers (IDR)
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/airport-transfer" className="hover:text-white transition-colors">
                  Devi Ahilya Bai Holkar T1 Bay 4 Pickup
                </Link>
              </li>
              <li>
                <Link to="/cabs/indore-to-ujjain" className="hover:text-white transition-colors">
                  Indore Airport to Ujjain Mahakal
                </Link>
              </li>
              <li>
                <Link to="/cabs/indore-to-bhopal" className="hover:text-white transition-colors">
                  Indore Airport to Bhopal Direct Taxi
                </Link>
              </li>
              <li>
                <Link to="/cabs/indore-to-omkareshwar" className="hover:text-white transition-colors">
                  Indore Airport to Omkareshwar
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display font-medium text-xs uppercase tracking-[0.06em] text-white">
              Fleet Categories
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/fleet?category=Hatchback" className="hover:text-white transition-colors">
                  Hatchback Cabs (Swift, Glanza, Baleno)
                </Link>
              </li>
              <li>
                <Link to="/fleet?category=Sedan" className="hover:text-white transition-colors">
                  Executive Sedans (Verna, Slavia, Dzire)
                </Link>
              </li>
              <li>
                <Link to="/fleet?category=SUV" className="hover:text-white transition-colors">
                  SUVs (XUV 7OO, Scorpio-N, Innova, Creta)
                </Link>
              </li>
              <li>
                <Link to="/self-drive" className="hover:text-white transition-colors">
                  Self-Drive Policies &amp; Rates
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
