/** Narrows the map and the list by altitude, speed and squawk code. */
import { formatNumber } from "../../lib/format.ts";
import { countActive, type Filters, HIGHEST_FEET, NO_FILTERS } from "./filters.ts";

interface SliderProps {
  label: string;
  unit: string;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

function Slider({ label, unit, max, step, value, onChange }: SliderProps) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        {label}
        <span className="text-bright tabular-nums">
          {formatNumber(value)} {unit}
        </span>
      </span>
      <input
        type="range"
        className="h-8 w-full"
        min={0}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    </label>
  );
}

interface PlaneFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export function PlaneFilters({ filters, onChange }: PlaneFiltersProps) {
  const active = countActive(filters);
  const set = (change: Partial<Filters>) => onChange({ ...filters, ...change });
  return (
    <details className="border-b">
      <summary className="label flex min-h-11 items-center gap-2 px-4 hover:text-phosphor">
        Filters
        {active > 0 && <span className="bg-phosphor px-1 text-void">{active} on</span>}
      </summary>
      <div className="space-y-2 px-4 pb-4">
        <Slider
          label="Above"
          unit="ft"
          max={HIGHEST_FEET}
          step={1_000}
          value={filters.minAltitude}
          onChange={(minAltitude) => set({ minAltitude })}
        />
        <Slider
          label="Below"
          unit="ft"
          max={HIGHEST_FEET}
          step={1_000}
          value={filters.maxAltitude}
          onChange={(maxAltitude) => set({ maxAltitude })}
        />
        <Slider
          label="Faster than"
          unit="kt"
          max={600}
          step={10}
          value={filters.minSpeed}
          onChange={(minSpeed) => set({ minSpeed })}
        />
        <label className="flex items-center justify-between gap-4 text-sm">
          Squawk code
          <input
            className="h-10 w-28 border border-edge bg-void px-3 text-bright placeholder:text-dim"
            inputMode="numeric"
            maxLength={4}
            placeholder="7700"
            value={filters.squawk}
            onChange={(event) => set({ squawk: event.target.value.replace(/[^0-7]/g, "") })}
          />
        </label>
        <button
          type="button"
          className="control mt-2 w-full disabled:opacity-50"
          disabled={active === 0}
          onClick={() => onChange(NO_FILTERS)}
        >
          Clear filters
        </button>
      </div>
    </details>
  );
}
