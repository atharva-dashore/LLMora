interface SegmentedProps<T extends string> {
  name: string;
  legend: string;
  marker?: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** For use on a dark background. */
  night?: boolean;
}

/** Native radio buttons shown side by side, so arrow keys and screen readers work as usual. */
export function Segmented<T extends string>({ name, legend, marker, options, value, onChange, night = false }: SegmentedProps<T>) {
  const selected = options.findIndex((option) => option.value === value);
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 font-medium">
        {legend}
        {marker && <span className="tag ml-2">{marker}</span>}
      </legend>
      <div className={`relative grid grid-cols-3 rounded-[0.9rem] p-1 ${night ? "bg-white/10" : "bg-[#e9ede1]"}`}>
        <span
          aria-hidden="true"
          className={`absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-[0.65rem] transition-transform duration-250 ease-out motion-reduce:transition-none ${night ? "bg-lime" : "bg-night shadow-[0_6px_14px_-6px_rgb(8_60_38/0.6)]"}`}
          style={{ transform: `translateX(${Math.max(selected, 0) * 100}%)` }}
        />
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative flex min-h-11 cursor-pointer items-center justify-center rounded-[0.65rem] px-1.5 py-1 text-center text-sm leading-tight font-medium transition-colors duration-200 sm:text-[0.95rem] has-focus-visible:outline-3 ${night ? "text-[#d5e2da] has-checked:text-ink has-focus-visible:outline-white" : "text-ink has-checked:text-white has-focus-visible:outline-leaf"}`}
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
