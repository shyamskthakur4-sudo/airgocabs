import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useStoreSettings } from '../../lib/store';
import { useReservationDrawer } from '../../lib/reservationDrawer';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileDialogRef = useRef<HTMLDialogElement>(null);
  const mobileSheetRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const settings = useStoreSettings();
  const { openDrawer } = useReservationDrawer();

  const navLinks = [
    { name: 'Fleet', path: '/fleet' },
    { name: 'Airport', path: '/airport-transfer' },
    { name: 'Outstation', path: '/with-driver' },
    { name: 'Concierge', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname.startsWith(path);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (isMobileMenuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isMobileMenuOpen && dialog.open) {
      dialog.close();
    }
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      dialog.returnValue = '';
      setIsMobileMenuOpen(false);
    };
    dialog.addEventListener('close', onClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const sheet = mobileSheetRef.current;
      if (!sheet) return false;
      const r = sheet.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="pointer-events-auto max-w-5xl mx-auto h-[56px] sm:h-[60px] rounded-full glass-pill px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Left: Clean Brand Wordmark */}
          <Link
            to="/"
            className="font-display font-semibold text-sm sm:text-[15px] tracking-[0.14em] uppercase text-[#0B0C0E] shrink-0 focus:outline-none"
          >
            AIRGOCABS
          </Link>

          {/* Center: 4 Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 lg:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-[13px] font-medium transition-colors duration-300 ease-apple ${
                  isActive(link.path)
                    ? 'text-[#0B0C0E]'
                    : 'text-[#6E6E73] hover:text-[#0B0C0E]'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right: Direct Hotline + Glossy Obsidian Book CTA */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <a
              href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
              className="text-[13px] font-medium text-[#6E6E73] hover:text-[#0B0C0E] tabular-nums transition-colors duration-300 ease-apple"
            >
              {settings.primaryPhone}
            </a>

            <button
              type="button"
              onClick={() => openDrawer()}
              className="px-4 py-2 rounded-full bg-[#0B0C0E] hover:bg-[#1D1F24] text-white text-xs font-medium transition-all duration-300 ease-apple hover:-translate-y-px"
            >
              Book a Car
            </button>
          </div>

          {/* Mobile Actions (< 768px) */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => openDrawer()}
              className="px-3.5 py-1.5 rounded-full bg-[#0B0C0E] text-white text-xs font-medium"
            >
              Book
            </button>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0B0C0E] hover:bg-black/[0.05] transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Frosted Glass Sheet */}
      <dialog
        ref={mobileDialogRef}
        {...({ closedby: 'any' } as any)}
        aria-labelledby="mobile-nav-heading"
        className="fixed inset-0 w-screen h-dvh max-w-none max-h-none m-0 p-0 bg-transparent md:hidden"
      >
        <div
          ref={mobileSheetRef}
          className="w-full h-full bg-[#FFFFFF]/92 backdrop-blur-2xl flex flex-col justify-between p-6 text-[#0B0C0E]"
        >
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-black/[0.08]">
              <h1
                id="mobile-nav-heading"
                className="font-display font-semibold text-sm tracking-[0.14em] uppercase text-[#0B0C0E]"
              >
                AIRGOCABS
              </h1>
              <button
                type="button"
                onClick={() => mobileDialogRef.current?.close()}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-full bg-[#F5F5F7] flex items-center justify-center text-[#0B0C0E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="mt-4 divide-y divide-black/[0.08]">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="min-h-[52px] flex items-center justify-between text-lg font-display font-medium text-[#0B0C0E]"
                >
                  <span>{link.name}</span>
                </Link>
              ))}
              <Link
                to="/self-drive"
                onClick={() => setIsMobileMenuOpen(false)}
                className="min-h-[52px] flex items-center justify-between text-lg font-display font-medium text-[#6E6E73]"
              >
                <span>Self-Drive Policies</span>
              </Link>
            </nav>
          </div>

          <div className="space-y-4 pt-6 border-t border-black/[0.08]">
            <a
              href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
              className="min-h-[48px] flex items-center justify-center rounded-full border border-black/[0.1] text-sm font-medium text-[#0B0C0E] tabular-nums"
            >
              Call {settings.primaryPhone}
            </a>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openDrawer();
              }}
              className="w-full min-h-[48px] rounded-full bg-[#0B0C0E] text-white text-sm font-medium"
            >
              Book a Car
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};
