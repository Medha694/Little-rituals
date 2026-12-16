import React from 'react';
import { HabitIcon } from '../types/rituals';

export function SatinBowIllustration({
  className = 'w-8 h-5',
  tone = 'baby',
}: {
  className?: string;
  tone?: 'powder' | 'baby' | 'dusty';
}) {
  const fillMain =
    tone === 'powder' ? '#DCEBFA' : tone === 'dusty' ? '#8FB5DC' : '#BBD5F0';
  const fillShadow =
    tone === 'powder' ? '#BBD5F0' : tone === 'dusty' ? '#637F9D' : '#8FB5DC';
  const strokeColor = '#405C78';

  return (
    <svg
      viewBox="0 0 64 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left ribbon tail */}
      <path
        d="M28 21C22 28 15 34 10 38L16 32L21 37C25 32 28 26 30 21Z"
        fill={fillShadow}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Right ribbon tail */}
      <path
        d="M36 21C42 28 49 34 54 38L48 32L43 37C39 32 36 26 34 21Z"
        fill={fillShadow}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Left bow loop */}
      <path
        d="M30 18C24 8 11 5 7 12C4 18 11 25 22 22C26 21 28 19.5 30 18Z"
        fill={fillMain}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M27 17.5C22 13 14 11 11 14"
        stroke="#F8F7F2"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Right bow loop */}
      <path
        d="M34 18C40 8 53 5 57 12C60 18 53 25 42 22C38 21 36 19.5 34 18Z"
        fill={fillMain}
        stroke={strokeColor}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M37 17.5C42 13 50 11 53 14"
        stroke="#F8F7F2"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Center satin knot with tiny pearl highlight */}
      <rect
        x="28.5"
        y="14"
        width="7"
        height="8"
        rx="3.2"
        fill={fillMain}
        stroke={strokeColor}
        strokeWidth="1.35"
      />
      <circle cx="32" cy="18" r="1.8" fill="#F8F7F2" />
    </svg>
  );
}

export function BlueHeartIcon({
  className = 'w-4 h-4',
  variant = 'filled',
}: {
  className?: string;
  variant?: 'outline' | 'soft' | 'filled';
}) {
  const fill =
    variant === 'filled'
      ? '#637F9D'
      : variant === 'soft'
        ? '#BBD5F0'
        : 'none';
  const stroke =
    variant === 'filled'
      ? '#405C78'
      : variant === 'soft'
        ? '#637F9D'
        : '#8FB5DC';

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 4.2 15.1 4.2 9.4C4.2 6.8 6.2 4.8 8.7 4.8C10.2 4.8 11.4 5.6 12 6.8C12.6 5.6 13.8 4.8 15.3 4.8C17.8 4.8 19.8 6.8 19.8 9.4C19.8 15.1 12 20.5 12 20.5Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {variant === 'filled' && (
        <path
          d="M7.6 8.4C7.9 7.5 8.7 7 9.4 7"
          stroke="#DCEBFA"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function BlueFlameIcon({
  className = 'w-6 h-6',
  lit = true,
}: {
  className?: string;
  lit?: boolean;
}) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14.4 3C14.8 7.1 11.7 9.4 10.6 12.2C9.8 10.8 9.7 9.5 9.9 8.2C7.4 10.4 6 13.4 6 16.4C6 21.1 9.6 24.8 14 24.8C18.4 24.8 22 21.1 22 16.4C22 11.5 18.7 6.8 14.4 3Z"
        fill={lit ? '#8FB5DC' : '#DCEBFA'}
        stroke={lit ? '#405C78' : '#8FB5DC'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 12.2C14.4 14.3 12.6 15.8 12.4 17.6C12.2 19.3 13.1 21.2 14.2 21.2C15.8 21.2 17.1 19.6 17.1 17.6C17.1 15.2 15.6 13.5 14.2 12.2Z"
        fill={lit ? '#DCEBFA' : '#F8F7F2'}
      />
      {lit && (
        <path
          d="M22.5 5.5L23.1 7.1L24.7 7.7L23.1 8.3L22.5 9.9L21.9 8.3L20.3 7.7L21.9 7.1L22.5 5.5Z"
          fill="#637F9D"
        />
      )}
    </svg>
  );
}

export function SilverSparkleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5L13.9 9.1L20.5 11L13.9 12.9L12 19.5L10.1 12.9L3.5 11L10.1 9.1L12 2.5Z"
        fill="#DCEBFA"
        stroke="#637F9D"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WhiteFlowerIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="6.2" r="3" fill="#F8F7F2" stroke="#8FB5DC" strokeWidth="1.2" />
      <circle cx="17.5" cy="10.2" r="3" fill="#F8F7F2" stroke="#8FB5DC" strokeWidth="1.2" />
      <circle cx="15.4" cy="16.5" r="3" fill="#F8F7F2" stroke="#8FB5DC" strokeWidth="1.2" />
      <circle cx="8.6" cy="16.5" r="3" fill="#F8F7F2" stroke="#8FB5DC" strokeWidth="1.2" />
      <circle cx="6.5" cy="10.2" r="3" fill="#F8F7F2" stroke="#8FB5DC" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="2.4" fill="#BBD5F0" stroke="#405C78" strokeWidth="1.1" />
    </svg>
  );
}

export function PearlDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#BBD5F0] to-[#8FB5DC]/60" />
      <span className="w-1.5 h-1.5 rounded-full bg-[#F8F7F2] border border-[#8FB5DC] shadow-xs" />
      <SilverSparkleIcon className="w-3.5 h-3.5" />
      <span className="w-2 h-2 rounded-full bg-[#F8F7F2] border border-[#637F9D] shadow-xs" />
      <SilverSparkleIcon className="w-3.5 h-3.5" />
      <span className="w-1.5 h-1.5 rounded-full bg-[#F8F7F2] border border-[#8FB5DC] shadow-xs" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#BBD5F0] to-[#8FB5DC]/60" />
    </div>
  );
}

export function CloudSparkleMotif({ className = 'w-16 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M22 36H59C64.5 36 69 31.8 69 26.5C69 21.6 65.1 17.6 60.2 17.2C58.4 11.4 53 7.2 46.6 7.2C39.6 7.2 33.7 12.1 32.5 18.7C31.3 18.2 30 18 28.6 18C22.8 18 18 22.5 18 28.1C18 32.4 20.8 36 22 36Z"
        fill="#DCEBFA"
        stroke="#8FB5DC"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M14 14L15 16.8L17.8 17.8L15 18.8L14 21.6L13 18.8L10.2 17.8L13 16.8L14 14Z"
        fill="#637F9D"
      />
      <circle cx="67" cy="11" r="1.6" fill="#F8F7F2" stroke="#8FB5DC" strokeWidth="1" />
    </svg>
  );
}

export function HabitMotifIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: HabitIcon;
  className?: string;
}) {
  switch (icon) {
    case 'bow':
      return <SatinBowIllustration className={className} tone="baby" />;
    case 'flower':
      return <WhiteFlowerIcon className={className} />;
    case 'sparkle':
      return <SilverSparkleIcon className={className} />;
    case 'pearl':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="8" cy="14" r="3.2" fill="#F8F7F2" stroke="#637F9D" strokeWidth="1.4" />
          <circle cx="15.5" cy="13.5" r="3.6" fill="#DCEBFA" stroke="#405C78" strokeWidth="1.4" />
          <circle cx="12" cy="8" r="2.8" fill="#F8F7F2" stroke="#637F9D" strokeWidth="1.4" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M6.5 17.5H17.8C19.8 17.5 21.3 16 21.3 14.1C21.3 12.3 19.9 10.9 18.1 10.7C17.4 8.3 15.2 6.5 12.5 6.5C9.7 6.5 7.4 8.5 7 11.2C4.9 11.5 3.3 13.1 3.3 15.1C3.3 16.5 4.7 17.5 6.5 17.5Z"
            fill="#DCEBFA"
            stroke="#405C78"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 6.5C4.5 5.4 5.4 4.5 6.5 4.5H11.5V19.5H6.5C5.4 19.5 4.5 18.6 4.5 17.5V6.5Z"
            fill="#DCEBFA"
            stroke="#405C78"
            strokeWidth="1.4"
          />
          <path
            d="M19.5 6.5C19.5 5.4 18.6 4.5 17.5 4.5H12.5V19.5H17.5C18.6 19.5 19.5 18.6 19.5 17.5V6.5Z"
            fill="#F8F7F2"
            stroke="#405C78"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 10H16V14.5C16 17.5 13.5 19.5 10.5 19.5C7.5 19.5 5 17.5 5 14.5V10Z"
            fill="#DCEBFA"
            stroke="#405C78"
            strokeWidth="1.4"
          />
          <path
            d="M16 11.2H17.6C18.9 11.2 19.8 12.1 19.8 13.3C19.8 14.5 18.9 15.4 17.6 15.4H16"
            stroke="#405C78"
            strokeWidth="1.4"
          />
          <path d="M8.5 6.8C8.5 5.8 9.2 5.2 9.2 4.3" stroke="#637F9D" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M12.2 6.8C12.2 5.8 12.9 5.2 12.9 4.3" stroke="#637F9D" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.8 15.7C12.1 15.7 9.1 12.7 9.1 9C9.1 7.2 9.8 5.6 11 4.4C7.2 4.8 4.2 8 4.2 11.9C4.2 16.1 7.6 19.5 11.8 19.5C15.5 19.5 18.6 16.8 19.2 13.3C18.2 14.8 17.1 15.7 15.8 15.7Z"
            fill="#BBD5F0"
            stroke="#405C78"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function SparkleBurst({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <span className="pointer-events-none absolute -top-2 -right-2 flex items-center gap-0.5" aria-hidden="true">
      <SilverSparkleIcon className="w-4 h-4 animate-sparkle-float" />
      <span className="w-1.5 h-1.5 rounded-full bg-[#BBD5F0] border border-[#637F9D] animate-sparkle-float" />
    </span>
  );
}
