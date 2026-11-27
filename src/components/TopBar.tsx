import { useMemo, useRef, useState } from 'react';
import type { Course, Region } from '../types';
import {
  ALL_REGIONS,
  HOLES_OPTIONS,
  PRICE_PRESETS,
  activeFilterCount,
  matchesQuery,
  type Filters,
  type HolesFilter,
} from '../lib/filters';
import { feeOf, toManwon, type FeeMode } from '../lib/format';
import { ChevronDown, CloseIcon, HeartIcon, SearchIcon } from './Icons';

interface Props {
  courses: Course[];
  filters: Filters;
  mode: FeeMode;
  onChange: (patch: Partial<Filters>) => void;
  onReset: () => void;
  onPickCourse: (c: Course) => void;
  onSubmitSearch: (matches: Course[]) => void;
}

export function TopBar({ courses, filters, mode, onChange, onReset, onPickCourse, onSubmitSearch }: Props) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const q = filters.query.trim();

  const suggestions = useMemo(() => (q ? courses.filter((c) => matchesQuery(c, q)).slice(0, 8) : []), [courses, q]);
  const allMatches = useMemo(() => (q ? courses.filter((c) => matchesQuery(c, q)) : []), [courses, q]);

  const regionCounts = useMemo(() => {
    const m = new Map<Region, number>();
    for (const c of courses) m.set(c.region, (m.get(c.region) ?? 0) + 1);
    return m;
  }, [courses]);

  const activeCount = activeFilterCount(filters);
  const showSuggest = focused && q.length > 0;

  return (
    <header className="topbar">
      <div className="search-row">
        <div className="brand" aria-label="필드맵">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18">
              <path d="M9 4v15" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M10 4.5 18 8l-8 3.5z" fill="#c9f2d9" />
            </svg>
          </span>
          <span className="brand-name">필드맵</span>
        </div>
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            inputRef.current?.blur();
            if (allMatches.length === 1) onPickCourse(allMatches[0]);
            else onSubmitSearch(allMatches);
          }}
        >
          <SearchIcon size={18} className="search-icon" />
          <input
            ref={inputRef}
            type="search"
            enterKeyHint="search"
            placeholder="골프장 이름, 지역 검색"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            onFocus={() => setFocused(true)}
            onBlur={() => window.setTimeout(() => setFocused(false), 150)}
            aria-label="골프장 검색"
            autoComplete="off"
          />
          {filters.query && (
            <button type="button" className="search-clear" aria-label="검색어 지우기" onClick={() => onChange({ query: '' })}>
              <CloseIcon size={16} />
            </button>
          )}
          {showSuggest && (
            <ul className="suggest" role="listbox">
              {suggestions.length === 0 && <li className="suggest-empty">검색 결과가 없어요</li>}
              {suggestions.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="suggest-item"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      inputRef.current?.blur();
                      onPickCourse(c);
                    }}
                  >
                    <span className="suggest-name">{c.name}</span>
                    <span className="suggest-meta">
                      {c.region} · {c.holes}홀 · {toManwon(feeOf(c, mode))}
                    </span>
                  </button>
                </li>
              ))}
              {allMatches.length > 1 && (
                <li>
                  <button
                    type="button"
                    className="suggest-all"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      inputRef.current?.blur();
                      onSubmitSearch(allMatches);
                    }}
                  >
                    ‘{q}’ 검색 결과 {allMatches.length}곳 지도에서 보기
                  </button>
                </li>
              )}
            </ul>
          )}
        </form>
      </div>

      <div className="chips" role="toolbar" aria-label="필터">
        <label className={`chip chip-select${filters.region !== 'all' ? ' is-on' : ''}`}>
          <span>{filters.region === 'all' ? '지역' : filters.region}</span>
          <ChevronDown />
          <select
            aria-label="지역 선택"
            value={filters.region}
            onChange={(e) => onChange({ region: e.target.value as Region | 'all' })}
          >
            <option value="all">전체 지역</option>
            {ALL_REGIONS.filter((r) => regionCounts.has(r)).map((r) => (
              <option key={r} value={r}>
                {r} ({regionCounts.get(r)})
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className={`chip${filters.type === '대중제' ? ' is-on' : ''}`}
          aria-pressed={filters.type === '대중제'}
          onClick={() => onChange({ type: filters.type === '대중제' ? 'all' : '대중제' })}
        >
          대중제
        </button>
        <button
          type="button"
          className={`chip${filters.type === '회원제' ? ' is-on' : ''}`}
          aria-pressed={filters.type === '회원제'}
          onClick={() => onChange({ type: filters.type === '회원제' ? 'all' : '회원제' })}
        >
          회원제
        </button>

        <label className={`chip chip-select${filters.holes !== 'all' ? ' is-on' : ''}`}>
          <span>{filters.holes === 'all' ? '홀수' : HOLES_OPTIONS.find((o) => o.value === filters.holes)?.label}</span>
          <ChevronDown />
          <select
            aria-label="홀수 선택"
            value={filters.holes}
            onChange={(e) => onChange({ holes: e.target.value as HolesFilter })}
          >
            {HOLES_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <label className={`chip chip-select${filters.price !== 'all' ? ' is-on' : ''}`}>
          <span>{filters.price === 'all' ? '가격대' : PRICE_PRESETS.find((p) => p.id === filters.price)?.label}</span>
          <ChevronDown />
          <select aria-label="가격대 선택" value={filters.price} onChange={(e) => onChange({ price: e.target.value })}>
            {PRICE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
                {p.id !== 'all' ? ` (${mode === 'weekday' ? '주중' : '주말'})` : ''}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className={`chip${filters.noCaddie ? ' is-on' : ''}`}
          aria-pressed={filters.noCaddie}
          onClick={() => onChange({ noCaddie: !filters.noCaddie })}
        >
          노캐디 가능
        </button>

        <button
          type="button"
          className={`chip chip-fav${filters.favoritesOnly ? ' is-on' : ''}`}
          aria-pressed={filters.favoritesOnly}
          onClick={() => onChange({ favoritesOnly: !filters.favoritesOnly })}
        >
          <HeartIcon size={14} filled={filters.favoritesOnly} /> 관심
        </button>

        {activeCount > 0 && (
          <button type="button" className="chip chip-reset" onClick={onReset}>
            초기화
          </button>
        )}
      </div>
    </header>
  );
}
