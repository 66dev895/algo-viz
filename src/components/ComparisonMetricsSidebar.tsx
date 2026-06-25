import { Scale, ArrowLeftRight, Move, CornerUpLeft, Layers } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { AlgorithmCategory, Step, StepMetrics } from '../algorithms/types';

interface MetricDef {
  key: keyof StepMetrics;
  label: string;
  Icon: LucideIcon;
}

const sortMetrics: MetricDef[] = [
  { key: 'comparisons', label: '比较次数', Icon: Scale },
  { key: 'swaps', label: '交换次数', Icon: ArrowLeftRight },
];

const backtrackMetrics: MetricDef[] = [
  { key: 'backtracks', label: '回溯次数', Icon: CornerUpLeft },
  { key: 'recursiveDepth', label: '递归深度', Icon: Layers },
];

const recursionMetrics: MetricDef[] = [
  { key: 'moves', label: '移动次数', Icon: Move },
  { key: 'recursiveDepth', label: '递归深度', Icon: Layers },
];

function getMetricsByCategory(category: AlgorithmCategory): MetricDef[] {
  if (category === 'sort') return sortMetrics;
  if (category === 'backtrack') return backtrackMetrics;
  return recursionMetrics;
}

function getWinner(
  a: number | undefined,
  b: number | undefined,
): 'a' | 'b' | 'tie' {
  if (typeof a !== 'number' || typeof b !== 'number') return 'tie';
  if (a < b) return 'a';
  if (b < a) return 'b';
  return 'tie';
}

interface ComparisonMetricsSidebarProps {
  category: AlgorithmCategory;
  stepsA: Step[];
  stepsB: Step[];
  nameA: string;
  nameB: string;
}

function findFinalMetric(
  steps: { metrics?: StepMetrics }[],
  key: keyof StepMetrics,
): number | undefined {
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const value = steps[i].metrics?.[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
  }
  return undefined;
}

export function ComparisonMetricsSidebar({
  category,
  stepsA,
  stepsB,
  nameA,
  nameB,
}: ComparisonMetricsSidebarProps) {
  const metrics = getMetricsByCategory(category);
  const totalStepsA = stepsA.length;
  const totalStepsB = stepsB.length;
  const hasData = totalStepsA > 0 && totalStepsB > 0;

  return (
    <aside className="comparison-metrics-sidebar" aria-label="对比指标">
      <h3 className="comparison-metrics-sidebar__title">指标对比</h3>
      <p className="comparison-metrics-sidebar__hint">最终累计，✓ 表示该指标更优</p>

      <table className="comparison-metrics-sidebar__table">
        <thead>
          <tr>
            <th scope="col">指标</th>
            <th scope="col" className="comparison-metrics-sidebar__th-a">
              A
            </th>
            <th scope="col" className="comparison-metrics-sidebar__th-b">
              B
            </th>
            <th scope="col" aria-label="胜方" />
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <span className="comparison-metrics-sidebar__row-label">总步数</span>
            </th>
            <td className={getWinner(totalStepsA, totalStepsB) === 'a' ? 'cell-winner-a' : ''}>
              {totalStepsA || '—'}
            </td>
            <td className={getWinner(totalStepsA, totalStepsB) === 'b' ? 'cell-winner-b' : ''}>
              {totalStepsB || '—'}
            </td>
            <td>
              {hasData && getWinner(totalStepsA, totalStepsB) !== 'tie' ? (
                <span className="comparison-metrics-sidebar__winner">
                  {getWinner(totalStepsA, totalStepsB).toUpperCase()}
                </span>
              ) : (
                '—'
              )}
            </td>
          </tr>
          {metrics.map(({ key, label, Icon }) => {
            const valueA = findFinalMetric(stepsA, key);
            const valueB = findFinalMetric(stepsB, key);
            const winner = getWinner(valueA, valueB);
            return (
              <tr key={key}>
                <th scope="row">
                  <span className="comparison-metrics-sidebar__row-label">
                    <Icon aria-hidden="true" size={12} />
                    {label}
                  </span>
                </th>
                <td className={winner === 'a' ? 'cell-winner-a' : ''}>
                  {typeof valueA === 'number' ? valueA : '—'}
                </td>
                <td className={winner === 'b' ? 'cell-winner-b' : ''}>
                  {typeof valueB === 'number' ? valueB : '—'}
                </td>
                <td>
                  {winner === 'tie' ? '—' : (
                    <span className="comparison-metrics-sidebar__winner">
                      {winner.toUpperCase()}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="comparison-metrics-sidebar__names">
        <span className="comparison-metrics-sidebar__name-a">{nameA}</span>
        <span className="comparison-metrics-sidebar__vs">VS</span>
        <span className="comparison-metrics-sidebar__name-b">{nameB}</span>
      </div>
    </aside>
  );
}
