import { demoCards } from '@/mocks/demo-data';
import type { Card } from '@/types/card';
import { availableActions } from './card-actions';

const byStatus = (status: Card['status']) => demoCards.find((card) => card.status === status)!;
const actions = (card: Card) => availableActions(card).map((item) => item.action);

describe('availableActions', () => {
  it('ne propose que les transitions autorisées par le backend', () => {
    expect(actions(byStatus('ACTIVE'))).toEqual(['suspend', 'duplicate', 'archive']);
    expect(actions(byStatus('DRAFT'))).toEqual(['publish', 'make-primary', 'duplicate', 'archive']);
    expect(actions(byStatus('SUSPENDED'))).toEqual([
      'reactivate',
      'make-primary',
      'duplicate',
      'archive',
    ]);
    expect(actions(byStatus('ARCHIVED'))).toEqual(['duplicate']);
  });

  it('bloque tout sauf la duplication après une suspension par l’administration', () => {
    expect(
      actions({ ...byStatus('SUSPENDED'), platformSuspendedAt: '2026-12-01T00:00:00Z' }),
    ).toEqual(['duplicate']);
  });

  it('demande une confirmation avant de suspendre ou d’archiver', () => {
    const withConfirm = availableActions(byStatus('ACTIVE'))
      .filter((item) => item.confirm)
      .map((item) => item.action);
    expect(withConfirm).toEqual(['suspend', 'archive']);
  });
});
