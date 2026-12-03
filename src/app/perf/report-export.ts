/** Lesson 70: loaded with import() only when the user clicks "Export CSV", so it never sits in main. */
export interface ReportRow { name: string; price: number; qty: number }

export function toCsv(rows: ReportRow[]): string {
  const header = 'name,price,qty,total';
  const lines = rows.map((r) => [r.name, r.price.toFixed(2), r.qty, (r.price * r.qty).toFixed(2)].join(','));
  return [header, ...lines].join('\n');
}

/** Never imported anywhere: tree shaking removes it from every bundle (search the build for its text). */
export function toPdfUnused(): string {
  return 'UNUSED_PDF_EXPORT_MARKER';
}
