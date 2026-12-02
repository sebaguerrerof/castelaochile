"use client";

import { useId, useState } from "react";

type Row = { question: string; answer: string };
const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("es").trim();

/** Questions as native disclosure rows. With search, rows are hidden as the person types (same behavior as the design). */
export function FaqList({ rows, searchable = false, aside, searchLabel, searchPlaceholder, emptyText }: { rows: Row[]; searchable?: boolean; aside?: React.ReactNode; searchLabel?: string; searchPlaceholder?: string; emptyText?: string }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const normalized = normalize(query);
  const matches = rows.map((row) => !normalized || normalize(row.question + " " + row.answer).includes(normalized));
  const visible = matches.filter(Boolean).length;
  const list = <div className="faq-list" id={searchable ? "all-faq" : undefined}>
    {rows.map((row, index) => <details hidden={!matches[index]} key={row.question} open={!!normalized && matches[index] ? true : undefined}><summary>{row.question}<span aria-hidden="true" className="expand" /></summary><p>{row.answer}</p></details>)}
    {searchable && <p className="faq-empty" hidden={visible > 0}>{emptyText || "No encontramos esa pregunta. Prueba otra palabra o escríbenos para orientarte."}</p>}
  </div>;
  if (!searchable) return list;
  return <>
    <aside>{aside}<label className="faq-search-label" htmlFor={id}>{searchLabel || "Buscar una pregunta"}</label><input autoComplete="off" id={id} onChange={(event) => setQuery(event.target.value)} placeholder={searchPlaceholder || "Por ejemplo, familia u online"} type="search" value={query} /><p aria-live="polite" className="search-status" id="faq-results">{visible} {visible === 1 ? "pregunta" : "preguntas"}</p></aside>
    {list}
  </>;
}
