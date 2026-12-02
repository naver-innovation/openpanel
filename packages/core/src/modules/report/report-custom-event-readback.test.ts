import { describe, expect, it } from 'bun:test';
import type { IChartEventItem } from './report.constants';
import { transformReportEventItem } from './report.service';

const event: IChartEventItem = {
  type: 'event',
  name: 'checkout_started',
  segment: 'event',
  filters: [],
};

describe('transformReportEventItem custom event readback', () => {
  it('keeps a saved custom event reference', () => {
    const result = transformReportEventItem(
      { ...event, name: 'Checkout activity', customEventId: 'custom-1' },
      0
    );

    expect(result).toHaveProperty('customEventId', 'custom-1');
  });

  it('preserves the readback shape of a regular event', () => {
    const result = transformReportEventItem(event, 0);

    expect(result).toMatchObject({ ...event, id: 'A' });
    expect(Object.hasOwn(result, 'customEventId')).toBe(false);
  });

  it('leaves an old list of expanded members out of the readback', () => {
    const result = transformReportEventItem(
      {
        ...event,
        anyOf: [{ name: 'old_checkout_event', filters: [] }],
      },
      0
    );

    expect(result).toHaveProperty('name', event.name);
    expect(result).not.toHaveProperty('anyOf');
  });
});
