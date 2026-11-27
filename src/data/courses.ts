// STUB — will be replaced by the data agent. Shape: Course[] from ../types
import type { Course } from '../types';

const hist = (wd: number, we: number) =>
  Array.from({ length: 12 }, (_, i) => ({
    month: `2025-${String(i + 12 > 12 ? i : 12).padStart(2, '0')}`,
    weekday: wd,
    weekend: we,
  }));

export const courses: Course[] = [
  { id: 'gyeonggi-001', name: '샘플CC A', region: '경기', address: '경기도 용인시', lat: 37.24, lng: 127.18, holes: 18, type: '대중제', noCaddieAvailable: false, greenFee: { weekday: 180000, weekend: 240000 }, feeHistory: hist(180000, 240000) },
  { id: 'gangwon-001', name: '샘플CC B', region: '강원', address: '강원도 춘천시', lat: 37.88, lng: 127.73, holes: 27, type: '회원제', noCaddieAvailable: true, greenFee: { weekday: 150000, weekend: 210000 }, feeHistory: hist(150000, 210000) },
];
