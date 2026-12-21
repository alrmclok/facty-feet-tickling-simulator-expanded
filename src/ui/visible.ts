/** Owned entries plus the next two not owned yet. */
export function visible<T extends { id: string }>(all: T[], owned: string[]): T[] {
  const notOwned = all.filter((x) => !owned.includes(x.id)).slice(0, 2)
  return all.filter((x) => owned.includes(x.id) || notOwned.includes(x))
}
