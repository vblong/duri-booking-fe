import { ClientServiceCatalog } from '../models/client-service.model';
import { getServiceColors } from './service-color.helper';

function booking(services: { name: string; color?: string | null }[]) {
  return {
    serviceCatalogs: [
      { serviceGroups: [{ services }] },
    ] as unknown as ClientServiceCatalog[],
  };
}

describe('getServiceColors', () => {
  it('returns an empty list when there are no services', () => {
    expect(getServiceColors(undefined)).toEqual([]);
    expect(getServiceColors({ serviceCatalogs: [] })).toEqual([]);
  });

  it('skips services without a color', () => {
    const result = getServiceColors(
      booking([
        { name: 'Hand', color: null },
        { name: 'Feet' },
        { name: 'Nails', color: '#ff69b4' },
      ]),
    );
    expect(result).toEqual([{ color: '#ff69b4', label: 'Nails' }]);
  });

  it('deduplicates colors case-insensitively and merges labels', () => {
    const result = getServiceColors(
      booking([
        { name: 'Pedicure', color: '#FF69B4' },
        { name: 'Hand', color: '#0000ff' },
        { name: 'Foot massage', color: '#ff69b4' },
      ]),
    );
    expect(result).toEqual([
      { color: '#FF69B4', label: 'Pedicure, Foot massage' },
      { color: '#0000ff', label: 'Hand' },
    ]);
  });
});
