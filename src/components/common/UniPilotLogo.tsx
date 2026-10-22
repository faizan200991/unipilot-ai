import React from 'react';

interface EmblemProps {
  className?: string;
  size?: number | string;
}

/**
 * UniPilotEmblem - The icon/favicon symbol
 * Deep navy "U" with electric sky-blue gauge needle arrow and pivot dot
 */
export const UniPilotEmblem: React.FC<EmblemProps> = ({ className = 'w-8 h-8', size }) => {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      aria-label="UniPilot AI Icon"
    >
      {/* Dark Navy "U" Body */}
      <path
        d="M160 130 V325 C160 380 205 425 260 425 C315 425 355 380 355 325 V280 H310 V325 C310 355 285 380 260 380 C235 380 205 355 205 325 V130 H160 Z"
        fill="#001D4A"
      />

      {/* Diagonal Gauge Arrow (Sky Blue #00A3FF) */}
      <path
        d="M245 355 L375 225 L395 245 L265 375 Z"
        fill="#00A3FF"
      />

      {/* Geometric Arrowhead pointing 45 deg */}
      <path
        d="M346 164 H434 V252 H390 V224 L374 240 L346 212 L362 196 H346 Z"
        fill="#00A3FF"
      />

      {/* Pivot on Shaft (Navy with White Center Dot) */}
      <g transform="translate(305, 295) rotate(45)">
        <rect x="-18" y="-18" width="36" height="36" fill="#001D4A" rx="3" />
        <circle cx="0" cy="0" r="5" fill="#FFFFFF" />
      </g>
    </svg>
  );
};

interface LogoProps {
  className?: string;
  height?: number | string;
  showTagline?: boolean;
  theme?: 'light' | 'dark';
}

/**
 * UniPilotLogo - The primary horizontal logo
 * Includes Emblem + "UniPilotAI" logotype + optional "Your studies. Smarter." tagline
 */
export const UniPilotLogo: React.FC<LogoProps> = ({
  className = 'h-9',
  height,
  showTagline = false,
  theme = 'light',
}) => {
  const navyColor = theme === 'dark' ? '#FFFFFF' : '#001D4A';
  const taglineColor = theme === 'dark' ? '#94A3B8' : '#556987';

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      style={height ? { height } : undefined}
    >
      {/* Scaled Emblem */}
      <svg
        viewBox="0 0 512 512"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-auto aspect-square shrink-0"
        aria-hidden="true"
      >
        <path
          d="M160 130 V325 C160 380 205 425 260 425 C315 425 355 380 355 325 V280 H310 V325 C310 355 285 380 260 380 C235 380 205 355 205 325 V130 H160 Z"
          fill="#001D4A"
        />
        <path
          d="M245 355 L375 225 L395 245 L265 375 Z"
          fill="#00A3FF"
        />
        <path
          d="M346 164 H434 V252 H390 V224 L374 240 L346 212 L362 196 H346 Z"
          fill="#00A3FF"
        />
        <g transform="translate(305, 295) rotate(45)">
          <rect x="-18" y="-18" width="36" height="36" fill="#001D4A" rx="3" />
          <circle cx="0" cy="0" r="5" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Typography */}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline font-black tracking-tight text-lg sm:text-xl">
          <span style={{ color: navyColor }}>UniPilot</span>
          <span className="text-[#00A3FF] ml-0.5">AI</span>
        </div>
        {showTagline && (
          <span
            className="text-[10px] font-medium tracking-normal mt-0.5 whitespace-nowrap"
            style={{ color: taglineColor }}
          >
            Your studies. Smarter.
          </span>
        )}
      </div>
    </div>
  );
};
