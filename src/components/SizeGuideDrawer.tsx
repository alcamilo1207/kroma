import React, { useState } from 'react';
import { X } from 'lucide-react';
import { KromaCircleEmblem } from './BrandMarks';

interface SizeGuideDrawerProps {
  open: boolean;
  onClose: () => void;
}

const COMPRESSION_CHART_IN = [
  { size: 'XS', chest: 16.5, length: 24.5, sleeve: 13.0 },
  { size: 'S', chest: 17.5, length: 25.5, sleeve: 13.5 },
  { size: 'M', chest: 18.5, length: 26.5, sleeve: 14.0 },
  { size: 'L', chest: 19.8, length: 27.5, sleeve: 14.6 },
  { size: 'XL', chest: 21.0, length: 28.5, sleeve: 15.2 },
  { size: 'XXL', chest: 22.4, length: 29.5, sleeve: 15.8 },
  { size: 'XXXL', chest: 23.8, length: 30.5, sleeve: 16.4 },
];

const HOODIE_CHART_IN = [
  { size: 'S', chest: 23.0, length: 26.0, shoulder: 22.5 },
  { size: 'M', chest: 24.5, length: 27.0, shoulder: 23.5 },
  { size: 'L', chest: 26.0, length: 28.0, shoulder: 24.5 },
  { size: 'XL', chest: 27.5, length: 29.0, shoulder: 25.5 },
  { size: 'XXL', chest: 29.0, length: 30.0, shoulder: 26.5 },
];

const BOTTOMS_CHART_IN = [
  { size: 'S', waist: 29, inseam: 30.5, legOpening: 9.5 },
  { size: 'M', waist: 31, inseam: 31.0, legOpening: 10.0 },
  { size: 'L', waist: 33, inseam: 31.5, legOpening: 10.5 },
  { size: 'XL', waist: 35, inseam: 32.0, legOpening: 11.0 },
  { size: 'XXL', waist: 37, inseam: 32.5, legOpening: 11.5 },
];

function fmt(val: number, unit: 'IN' | 'CM'): string {
  if (unit === 'IN') return `${val.toFixed(1)}"`;
  return `${(val * 2.54).toFixed(1)} cm`;
}

export const SizeGuideDrawer: React.FC<SizeGuideDrawerProps> = ({ open, onClose }) => {
  const [unit, setUnit] = useState<'IN' | 'CM'>('IN');

  if (!open) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="KROMA Size Guide"
    >
      <div className="drawer-panel drawer-panel--wide" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <span className="drawer-title">SIZE GUIDE</span>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close size guide"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="drawer-body size-guide-watermark">
          <div className="size-guide-watermark__bg" aria-hidden="true">
            <KromaCircleEmblem color="#000000" size={320} />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 18,
              position: 'relative',
              zIndex: 1,
            }}
          >
            <span className="pdp-label" style={{ color: 'rgba(0,0,0,0.6)' }}>
              MEASURED FLAT GARMENT
            </span>
            <div className="size-guide-unit-toggle" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`size-guide-unit-btn ${
                  unit === 'IN' ? 'size-guide-unit-btn--active' : ''
                }`}
                onClick={() => setUnit('IN')}
              >
                IN
              </button>
              <button
                type="button"
                className={`size-guide-unit-btn ${
                  unit === 'CM' ? 'size-guide-unit-btn--active' : ''
                }`}
                onClick={() => setUnit('CM')}
              >
                CM
              </button>
            </div>
          </div>

          {/* Compression T-Shirt Table */}
          <div className="size-guide-table-wrap">
            <div className="size-guide-heading">
              <span>SIZE CHART — COMPRESSION TOPS</span>
            </div>
            <table className="size-table">
              <thead>
                <tr>
                  <th>SIZE</th>
                  <th>CHEST</th>
                  <th>LENGTH</th>
                  <th>RAGLAN SLEEVE</th>
                </tr>
              </thead>
              <tbody>
                {COMPRESSION_CHART_IN.map((row) => (
                  <tr key={row.size}>
                    <td>{row.size}</td>
                    <td>{fmt(row.chest, unit)}</td>
                    <td>{fmt(row.length, unit)}</td>
                    <td>{fmt(row.sleeve, unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Boxy Hoodies / Jackets */}
          <div className="size-guide-table-wrap">
            <div className="size-guide-heading">
              <span>SIZE CHART — BOXY HOODIES &amp; OUTERWEAR</span>
            </div>
            <table className="size-table">
              <thead>
                <tr>
                  <th>SIZE</th>
                  <th>CHEST</th>
                  <th>LENGTH</th>
                  <th>SHOULDER</th>
                </tr>
              </thead>
              <tbody>
                {HOODIE_CHART_IN.map((row) => (
                  <tr key={row.size}>
                    <td>{row.size}</td>
                    <td>{fmt(row.chest, unit)}</td>
                    <td>{fmt(row.length, unit)}</td>
                    <td>{fmt(row.shoulder, unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bottoms */}
          <div className="size-guide-table-wrap">
            <div className="size-guide-heading">
              <span>SIZE CHART — TRACK PANTS &amp; SHORTS</span>
            </div>
            <table className="size-table">
              <thead>
                <tr>
                  <th>SIZE</th>
                  <th>WAIST</th>
                  <th>INSEAM</th>
                  <th>LEG OPENING</th>
                </tr>
              </thead>
              <tbody>
                {BOTTOMS_CHART_IN.map((row) => (
                  <tr key={row.size}>
                    <td>{row.size}</td>
                    <td>{fmt(row.waist, unit)}</td>
                    <td>{fmt(row.inseam, unit)}</td>
                    <td>{fmt(row.legOpening, unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
