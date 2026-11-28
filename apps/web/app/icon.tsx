import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

/** Favicon: the same mark as <LogoMark/> (solid indigo tile, open "C", hub dot). */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#4f46e5',
          borderRadius: 8,
        }}
      >
        <svg width="32" height="32" viewBox="0 0 32 32">
          <path d="M20.6 11.4A6.5 6.5 0 1 0 20.6 20.6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          <circle cx="16" cy="16" r="2.25" fill="#fff" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
