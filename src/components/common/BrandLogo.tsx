import { useState } from 'react';
import { isValidImageUrl } from '../../utils/whatsapp';

interface BrandLogoProps {
  name: string;
  logoUrl?: string;
  inverted?: boolean;
}

export function BrandLogo({ name, logoUrl, inverted = false }: BrandLogoProps) {
  const [imgErr, setImgErr] = useState(false);
  const showCustom = Boolean(logoUrl && isValidImageUrl(logoUrl) && !imgErr);

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      {showCustom ? (
        <img
          src={logoUrl}
          alt={name}
          onError={() => setImgErr(true)}
          className="h-8 w-8 shrink-0 rounded-lg border border-[#E4DCCB]/50 bg-white object-contain p-0.5"
        />
      ) : (
        <svg
          width="30"
          height="30"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="1"
            y="1"
            width="34"
            height="34"
            rx="9"
            fill={inverted ? '#FBF8F1' : '#064E3B'}
          />
          <path
            d="M11 25V16.5C11 12.3579 14.134 9 18 9C21.866 9 25 12.3579 25 16.5V25"
            stroke={inverted ? '#064E3B' : '#D1B26D'}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M18 25V14M18 17C16.2 17 15 15.8 15 14.2M18 19.5C19.8 19.5 21 18.3 21 16.7M18 22C16.4 22 15.3 20.9 15.3 19.5"
            stroke={inverted ? '#B48A3E' : '#FBF8F1'}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 25H26.5"
            stroke={inverted ? '#064E3B' : '#D1B26D'}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        className={`font-display text-lg font-semibold tracking-tight ${
          inverted ? 'text-[#FBF8F1]' : 'text-[#064E3B]'
        }`}
      >
        {name}
      </span>
    </span>
  );
}
