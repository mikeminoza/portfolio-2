"use client";

import { set, useClient, type ObjectInputProps } from "sanity";
import { findBlanks, loadBlanks } from "@/sanity/blanks";
import { apiVersion } from "@/sanity/env";

/**
 * Sits above a document's fields while some are blank and the site is filling
 * them from its code. One click copies that text into the fields, so there is
 * something to edit; nothing reaches the site until it is published.
 */
export function BlanksNotice(props: ObjectInputProps) {
  const { schemaType, value, onChange, readOnly, renderDefault } = props;
  const client = useClient({ apiVersion });
  const blanks = findBlanks(schemaType.name, value);

  const load = async () => {
    const ready = await loadBlanks(schemaType.name, value, client);
    onChange(ready.map(([name, text]) => set(text, [name])));
  };

  if (readOnly || !blanks.length) return renderDefault(props);

  const titles = blanks.map(
    ([name]) => schemaType.fields.find((field) => field.name === name)?.type.title ?? name,
  );

  return (
    <>
      <div
        style={{
          display: "grid",
          gap: "0.75rem",
          justifyItems: "start",
          marginBottom: "1.5rem",
          padding: "1rem",
          border: "1px solid color-mix(in srgb, currentColor 25%, transparent)",
          borderRadius: 6,
          font: "0.875rem/1.5 system-ui, sans-serif",
        }}
      >
        <p style={{ margin: 0 }}>
          <strong>
            {blanks.length === 1 ? "1 field is blank" : `${blanks.length} fields are blank`}
          </strong>
          , so the site is showing its built-in text for: {titles.join(", ")}.
        </p>
        <button
          type="button"
          onClick={load}
          style={{
            padding: "0.5rem 0.875rem",
            border: "1px solid currentColor",
            borderRadius: 4,
            background: "none",
            color: "inherit",
            font: "inherit",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Load that text here
        </button>
        <p style={{ margin: 0 }}>Then edit what you like and publish.</p>
      </div>
      {renderDefault(props)}
    </>
  );
}
