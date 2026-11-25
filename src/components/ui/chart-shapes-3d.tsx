"use client";

import { useId } from "react";
import { Sector } from "recharts";
import { pieWallPaths, prismGeometry } from "@/lib/chart-geometry";

type BarShapeProps = {
  x?: number; y?: number; width?: number; height?: number;
  fill?: string; layout?: string;
};

/** The front face uses Recharts' original coordinates, including negative values. */
export function Bar3DShape({ x = 0, y = 0, width = 0, height = 0, fill = "#0ea5e9", layout }: BarShapeProps) {
  const id = `bar-${useId().replace(/:/g, "")}`;
  const geometry = prismGeometry(x, y, width, height, layout === "vertical");
  if (!geometry) return null;
  return (
    <g className="chart-prism transition-all duration-200 hover:brightness-125" data-chart-shape="bar-3d">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={fill} />
          <stop offset="1" stopColor={fill} stopOpacity={0.78} />
        </linearGradient>
      </defs>
      <path d={geometry.side} fill={fill} />
      <path d={geometry.side} fill="#071c38" fillOpacity={0.35} />
      <path d={geometry.cap} fill={fill} />
      <path d={geometry.cap} fill="white" fillOpacity={0.25} />
      <rect {...geometry.front} fill={`url(#${id})`} />
      <path d={geometry.highlight} fill="none" stroke="white" strokeOpacity={0.25} />
    </g>
  );
}

type PieShapeProps = {
  cx?: number; cy?: number; innerRadius?: number; outerRadius?: number;
  startAngle?: number; endAngle?: number; fill?: string;
};

/** Elliptical top with visible outer and inner walls, in either winding direction. */
export function Pie3DShape({ cx = 0, cy = 0, innerRadius = 0, outerRadius = 0, startAngle = 0, endAngle = 0, fill = "#0ea5e9" }: PieShapeProps) {
  const id = `pie-${useId().replace(/:/g, "")}`;
  const depth = Math.min(20, outerRadius * 0.18);
  const walls = pieWallPaths(cx, cy, innerRadius, outerRadius, startAngle, endAngle, depth);
  if (!walls) return null;
  return (
    <g className="chart-slice transition-all duration-200 hover:brightness-125" data-chart-shape="pie-3d">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={fill} stopOpacity={0.82} />
          <stop offset="0.5" stopColor={fill} />
          <stop offset="1" stopColor={fill} stopOpacity={0.92} />
        </linearGradient>
      </defs>
      {walls.map((path, index) => (
        <g key={index}>
          <path d={path} fill={fill} />
          <path d={path} fill="#071c38" fillOpacity={0.38} />
        </g>
      ))}
      <g transform={`translate(0 ${cy * 0.28}) scale(1 0.72)`}>
        <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius}
          startAngle={startAngle} endAngle={endAngle} fill={`url(#${id})`}
          stroke={Math.abs(endAngle - startAngle) >= 359.99 ? "none" : "hsl(var(--card))"} strokeWidth={1.5} />
      </g>
    </g>
  );
}
