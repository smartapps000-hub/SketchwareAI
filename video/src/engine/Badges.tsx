// Gold #1 crown and green completion check (shared by Act 03's reveal and Act 04's lockup).
import React from "react";
import { C, F } from "./tokens";

export const Crown: React.FC<{ size: number; label?: string }> = ({ size, label = "#1" }) => (
  <svg width={size} height={size * 0.78} viewBox="0 0 120 94">
    <defs>
      <linearGradient id="cr-g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE07A" />
        <stop offset="0.55" stopColor={C.gold} />
        <stop offset="1" stopColor={C.goldDeep} />
      </linearGradient>
    </defs>
    <path d="M10 80 L4 22 L34 48 L60 8 L86 48 L116 22 L110 80 Z" fill="url(#cr-g)" stroke="#B07800" strokeWidth="3" strokeLinejoin="round" />
    <rect x="10" y="78" width="100" height="14" rx="5" fill="url(#cr-g)" stroke="#B07800" strokeWidth="3" />
    {[[4, 22], [60, 8], [116, 22]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="7" fill="#FFF2C2" stroke="#B07800" strokeWidth="2" />
    ))}
    <text x="60" y="68" textAnchor="middle" fontFamily={F.body} fontWeight={800} fontSize="30" fill="#7A4E00">
      {label}
    </text>
  </svg>
);

export const Check: React.FC<{ size: number; draw: number }> = ({ size, draw }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill={C.green} />
    <path
      d="M28 52 L44 67 L73 36"
      fill="none"
      stroke="#fff"
      strokeWidth="10"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="70"
      strokeDashoffset={70 * (1 - draw)}
    />
  </svg>
);

