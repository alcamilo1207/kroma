import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Instagram } from 'lucide-react';
import { CURRENCIES, CurrencyOption } from '../data/brand';
import { KromaCircleEmblem } from './BrandMarks';

interface FooterProps {
  currency: CurrencyOption;
  onSelectCurrency: (currency: CurrencyOption) => void;
  onOpenSearch: () => void;
  onOpenPolicy: (policyKey: string) => void;
  onScrollTop: () => void;
}

const FOOTER_POLICY_LINKS = [
  'Privacy Policy',
  'Refund Policy',
  'Shipping Policy',
  'Terms of Service',
  'Contact Us',
  'Stockists',
];

export const Footer: React.FC<FooterProps> = ({
  currency,
  onSelectCurrency,
  onOpenSearch,
  onOpenPolicy,
  onScrollTop,
}) => {
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const popoutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoutRef.current && !popoutRef.current.contains(event.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <footer id="SiteFooter" className="site-footer">
      <div className="site-container">
        {/* Centered Circular KROMA Emblem */}
        <div className="site-footer__emblem-row">
          <button
            type="button"
            className="site-footer__emblem-btn"
            onClick={onScrollTop}
            aria-label="Back to top"
          >
            <KromaCircleEmblem color="#ffffff" size={168} />
          </button>
        </div>

        {/* Bottom Two-Column Bar */}
        <div className="site-footer__bottom">
          <div className="site-footer__social">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="site-footer__social-link"
              aria-label="KROMA on Instagram"
            >
              <Instagram size={22} strokeWidth={1.8} />
            </a>
          </div>

          <div className="site-footer__right">
            {/* Country / Currency Popout Selector */}
            <div className="currency-popout" ref={popoutRef}>
              <button
                type="button"
                className="currency-popout__trigger"
                onClick={() => setCurrencyOpen((prev) => !prev)}
                aria-expanded={currencyOpen}
                aria-label="Select country and currency"
              >
                <span aria-hidden="true">{currency.flag}</span>
                <span>{currency.label}</span>
                <ChevronDown size={14} />
              </button>

              {currencyOpen && (
                <div className="currency-popout__menu" role="listbox">
                  {CURRENCIES.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      role="option"
                      aria-selected={opt.code === currency.code}
                      className={`currency-popout__item ${
                        opt.code === currency.code ? 'currency-popout__item--active' : ''
                      }`}
                      onClick={() => {
                        onSelectCurrency(opt);
                        setCurrencyOpen(false);
                      }}
                    >
                      <span>{opt.flag}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="site-footer__copyright">© 2026, KROMA.</div>

            <div className="site-footer__links">
              <button
                type="button"
                className="site-footer__link"
                onClick={onOpenSearch}
              >
                Search
              </button>
              {FOOTER_POLICY_LINKS.map((link) => (
                <button
                  key={link}
                  type="button"
                  className="site-footer__link"
                  onClick={() => onOpenPolicy(link)}
                >
                  {link}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
