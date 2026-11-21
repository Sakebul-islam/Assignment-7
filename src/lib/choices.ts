// Option lists for dropdowns. Plain data, usable from Server and Client Components.

export type Choice = { value: string; label: string };

// Builds choices from enum-like strings, with an optional empty first option
export function enumChoices(
  options: readonly string[],
  toLabel: (value: string) => string,
  emptyOption?: string,
): Choice[] {
  const list = options.map((option) => ({
    value: option,
    label: toLabel(option),
  }));
  return emptyOption === undefined
    ? list
    : [{ value: "", label: emptyOption }, ...list];
}
