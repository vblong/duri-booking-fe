import { ClientServiceCatalog } from '../models/client-service.model';

export interface ServiceColor {
  color: string;
  // names of all services sharing this color
  label: string;
}

/** Unique service colors of a booking, in booking order. Services without a color are skipped. */
export function getServiceColors(
  booking: { serviceCatalogs?: ClientServiceCatalog[] | null } | null | undefined,
): ServiceColor[] {
  const byColor = new Map<string, { color: string; names: string[] }>();
  for (const sc of booking?.serviceCatalogs ?? []) {
    for (const sg of sc?.serviceGroups ?? []) {
      for (const s of sg?.services ?? []) {
        if (!s?.color) continue;
        const key = s.color.toLowerCase();
        const entry = byColor.get(key) ?? { color: s.color, names: [] };
        entry.names.push(s.name);
        byColor.set(key, entry);
      }
    }
  }
  return [...byColor.values()].map((e) => ({
    color: e.color,
    label: e.names.join(', '),
  }));
}
