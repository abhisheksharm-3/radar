/** Labelled values set in a grid, as on an instrument panel. */
import type { ReactNode } from "react";

export interface Reading {
  label: string;
  value: string | number | undefined;
  unit?: string;
}

/** Readings the aircraft does not send are left out instead of shown as dashes. */
export function Readings({ readings }: { readings: Reading[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px bg-line">
      {readings
        .filter(({ value }) => value !== undefined && value !== "")
        .map(({ label, value, unit }) => (
          <div key={label} className="bg-panel px-4 py-2 last:odd:col-span-2">
            <dt className="label text-dim">{label}</dt>
            <dd className="text-bright tabular-nums">
              {value} {unit && <span className="text-sm text-dim">{unit}</span>}
            </dd>
          </div>
        ))}
    </dl>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t">
      <h3 className="label px-4 py-3 text-phosphor">{title}</h3>
      {children}
    </section>
  );
}

export function PanelHeader({
  title,
  detail,
  onClose,
}: {
  title: string;
  detail: string;
  onClose: () => void;
}) {
  return (
    <header className="flex items-start justify-between gap-3 border-b p-4">
      <div className="min-w-0">
        <h2 className="truncate font-display text-title text-bright">{title}</h2>
        <p className="text-sm text-dim">{detail}</p>
      </div>
      <button type="button" className="control shrink-0" onClick={onClose}>
        Back
      </button>
    </header>
  );
}
