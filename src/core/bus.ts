// Tiny event bus.
type Fn = (data?: unknown) => void
const map = new Map<string, Set<Fn>>()

export const bus = {
  on(name: string, fn: Fn): () => void {
    if (!map.has(name)) map.set(name, new Set())
    map.get(name)!.add(fn)
    return () => map.get(name)?.delete(fn)
  },
  emit(name: string, data?: unknown) {
    map.get(name)?.forEach((fn) => fn(data))
  },
}
