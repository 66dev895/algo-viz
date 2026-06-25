import { ArrowLeftRight, CornerUpLeft, Layers, Move, Scale } from 'lucide-react';
import type { ReactElement } from 'react';
import type { Algorithm, Step, StepMetrics, StepType } from '../algorithms/types';
import type { LucideIcon } from 'lucide-react';

const stepTypeLabels: Record<StepType, string> = {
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

interface MetricItem {
  label: string;
  value: number;
  Icon: LucideIcon;
}

function getMetricItems(metrics?: StepMetrics): MetricItem[] {
  if (!metrics) return [];
  const items: MetricItem[] = [
    { label: '比较', value: metrics.comparisons ?? Number.NaN, Icon: Scale },
    { label: '交换', value: metrics.swaps ?? Number.NaN, Icon: ArrowLeftRight },
    { label: '移动', value: metrics.moves ?? Number.NaN, Icon: Move },
    { label: '回溯', value: metrics.backtracks ?? Number.NaN, Icon: CornerUpLeft },
    { label: '深度', value: metrics.recursiveDepth ?? Number.NaN, Icon: Layers },
  ];
  return items.filter((item) => Number.isFinite(item.value));
}

interface InfoPanelProps {
  algorithm: Algorithm;
  step?: Step;
}

function renderMultilineDescription(text: string | undefined): ReactElement[] {
  if (!text) return [];
  return text.split('\n').map((line, index) => (
    <p className="step-description" key={index}>
      {line}
    </p>
  ));
}

export function InfoPanel({ algorithm, step }: InfoPanelProps) {
  const metricItems = getMetricItems(step?.metrics);
  const stepDescriptionLines = renderMultilineDescription(step?.description);
  const algorithmDescriptionLines = renderMultilineDescription(algorithm.description);

  return (
    <aside className="info-panel" aria-label="步骤信息">
      <section className="info-section">
        <p className="eyebrow">Step</p>
        <h2>{step?.title ?? '未生成步骤'}</h2>
        <span className={`step-type step-type--${step?.type ?? 'init'}`}>
          {step ? stepTypeLabels[step.type] : '等待'}
        </span>
        <div className="description-block">
          {stepDescriptionLines.length > 0 ? stepDescriptionLines : renderMultilineDescription(algorithm.description)}
        </div>
      </section>

      <section className="info-section">
        <p className="eyebrow">Metrics</p>
        <div className="metric-grid">
          {metricItems.length > 0 ? (
            metricItems.map(({ label, value, Icon }) => (
              <div className="metric-item" key={label}>
                <span className="metric-item__label">
                  <Icon aria-hidden="true" className="metric-item__icon" size={14} />
                  {label}
                </span>
                <strong>{value}</strong>
              </div>
            ))
          ) : (
            <p className="muted-text">暂无指标</p>
          )}
        </div>
      </section>

      <section className="info-section">
        <p className="eyebrow">Algorithm</p>
        <h2>{algorithm.name}</h2>
        <div className="description-block">{algorithmDescriptionLines}</div>
        <dl className="complexity-list">
          {algorithm.complexity.best && (
            <>
              <dt>最好</dt>
              <dd>{algorithm.complexity.best}</dd>
            </>
          )}
          {algorithm.complexity.average && (
            <>
              <dt>平均</dt>
              <dd>{algorithm.complexity.average}</dd>
            </>
          )}
          <dt>最坏</dt>
          <dd>{algorithm.complexity.worst}</dd>
          <dt>空间</dt>
          <dd>{algorithm.complexity.space}</dd>
        </dl>
      </section>
    </aside>
  );
}
