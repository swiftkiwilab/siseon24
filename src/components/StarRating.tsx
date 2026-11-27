import { StarIcon } from './Icons';

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="stars" aria-label={`5점 만점에 ${value.toFixed(1)}점`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <StarIcon key={i} size={size} filled={i <= Math.round(value)} />
      ))}
    </span>
  );
}

export function StarInput({
  value,
  onChange,
  label,
  id,
}: {
  value: number;
  onChange: (v: number) => void;
  label: string;
  id: string;
}) {
  return (
    <div className="star-input" role="radiogroup" aria-labelledby={id}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${label} ${i}점`}
          className={i <= value ? 'is-on' : ''}
          onClick={() => onChange(i)}
        >
          <StarIcon size={26} filled={i <= value} />
        </button>
      ))}
    </div>
  );
}
