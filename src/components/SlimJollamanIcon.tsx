import React from 'react';

interface SlimJollamanIconProps {
  className?: string;
}

/**
 * 슬림 SVG 졸라맨(J-man한글) 아이콘 — PC·모바일 공통
 * index.css의 .stickman-arm-wave 애니메이션과 연동됩니다.
 */
export const SlimJollamanIcon: React.FC<SlimJollamanIconProps> = ({
  className = 'w-[20px] h-[28px]',
}) => (
  <svg
    viewBox="0 0 36 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`block select-none pointer-events-none overflow-visible ${className}`}
    aria-hidden="true"
  >
    {/* 슬림 머리 */}
    <circle
      cx="18"
      cy="10"
      r="6.2"
      fill="#FFFFFF"
      stroke="#1E293B"
      strokeWidth="2.1"
    />
    {/* 눈과 미소 */}
    <circle cx="15.8" cy="9.4" r="1.05" fill="#1E293B" />
    <circle cx="20.2" cy="9.4" r="1.05" fill="#1E293B" />
    <path
      d="M15.8 12.1 Q18 14.0 20.2 12.1"
      stroke="#1E293B"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {/* 날씬한 몸통 */}
    <line
      x1="18"
      y1="16.2"
      x2="18"
      y2="31"
      stroke="#1E293B"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    {/* 왼팔 */}
    <line
      x1="18"
      y1="19.5"
      x2="10.5"
      y2="26.5"
      stroke="#1E293B"
      strokeWidth="2.0"
      strokeLinecap="round"
    />
    {/* 오른팔 (손 흔들기 애니메이션) */}
    <g transform="translate(18, 19.5)">
      <line
        x1="0"
        y1="0"
        x2="0"
        y2="9.5"
        stroke="#1E293B"
        strokeWidth="2.0"
        strokeLinecap="round"
        className="stickman-arm-wave"
      />
    </g>
    {/* 날씬한 두 다리와 발 */}
    <line
      x1="18"
      y1="31"
      x2="12.5"
      y2="43.5"
      stroke="#1E293B"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <line
      x1="12.5"
      y1="43.5"
      x2="9.8"
      y2="43.8"
      stroke="#1E293B"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <line
      x1="18"
      y1="31"
      x2="23.5"
      y2="43.5"
      stroke="#1E293B"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <line
      x1="23.5"
      y1="43.5"
      x2="26.2"
      y2="43.8"
      stroke="#1E293B"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);
