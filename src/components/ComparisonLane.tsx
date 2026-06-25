import { Scale, ArrowLeftRight, Move, CornerUpLeft, Layers } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Algorithm, Step, StepMetrics } from '../algorithms/types';
import { Visualizer } from './Visualizer';

const stepTypeLabels: Record<Step['type'], string> = {
  init: '初始化',
  compare: '比较',
  swap: '交换',
  partition: '分区',
  try: '尝试',
  conflict: '冲突',
  place: '放置',
  backtrack: '回溯',
  'recursive-call': '递归调用',
  move: '移动',
  done: '完成',
  'no-solution': '无解',
};

interface LiveMetric {
  key: keyof StepMetrics;
  label: string;
  Icon: LucideIcon;
}

const liveMetricDefs: LiveMetric[] = [
  { key: 'comparisons', label: '比较', Icon: Scale },
  { key: 'swaps', label: '交换', Icon: ArrowLeftRight },
  { key: 'moves', label: '移动', Icon: Move },
  { key: 'backtracks', label: '回溯', Icon: CornerUpLeft },
  { key: 'recursiveDepth', label: '深度', Icon: Layers },
];

interface ComparisonLaneProps {
  side: 'a' | 'b';
  algorithm: Algorithm;
  step: Step | undefined;
  currentIndex: number;
  totalSteps: number;
}

export function ComparisonLane({ side, algorithm, step, currentIndex, totalSteps }: ComparisonLaneProps) {
  const label = side === 'a' ? 'A' : 'B';
  const colorClass = side === 'a' ? 'comparison-lane--a' : 'comparison-lane--b';
  const liveMetrics = liveMetricDefs.filter((m) => {
    const v = step?.metrics?.[m.key];
    return typeof v === 'number' && Number.isFinite(v);
  });

  return (
    <article className={`comparison-lane ${colorClass}`} aria-label={`${algorithm.name} 视图`}>
      <header className="comparison-lane__header">
        <span className={`comparison-lane__label comparison-lane__label--${side}`}>{label}</span>
        <strong className="comparison-lane__title">{algorithm.name}</strong>
        <span className="comparison-lane__step">
          步骤 {totalSteps > 0 ? currentIndex + 1 : 0} / {totalSteps}
        </span>
      </header>

      <div className="comparison-lane__visual">
        <Visualizer algorithm={algorithm} step={step} />
      </div>

      <div className="comparison-lane__footer">
        {step ? (
          <>
            <div className="comparison-lane__step-info">
              <span className={`step-type step-type--${step.type}`}>{stepTypeLabels[step.type]}</span>
              <p className="comparison-lane__description">{step.title ?? step.description}</p>
            </div>
            {liveMetrics.length > 0 && (
              <div className="comparison-lane__live">
                {liveMetrics.map(({ key, label: metricLabel, Icon }) => {
                  const value = step.metrics?.[key];
                  return (
                    <span className="comparison-lane__live-item" key={key}>
                      <Icon aria-hidden="true" size={12} />
                      <span className="comparison-lane__live-label">{metricLabel}</span>
                      <strong>{value}</strong>
                    </span>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <p className="comparison-lane__empty">点击「应用输入」开始演示</p>
        )}
      </div>
    </article>
  );
}
