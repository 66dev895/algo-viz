import type { SortSnapshot, Step } from '../../algorithms/types';

interface BarRendererProps {
  step: Step;
}

export function BarRenderer({ step }: BarRendererProps) {
  const snapshot = step.snapshot as SortSnapshot;
  const maxValue = Math.max(...snapshot.array, 1);
  const highlightedIndices = new Set(step.highlights?.indices ?? []);
  const range = step.highlights?.range ?? snapshot.range;
  const showValues = snapshot.array.length <= 18;

  return (
    <div className="bar-renderer" role="img" aria-label="排序数组柱状图">
      <div className="bar-track">
        {snapshot.array.map((value, index) => {
          const isHighlighted = highlightedIndices.has(index);
          const isPivot = step.highlights?.pivotIndex === index || snapshot.pivotIndex === index;
          const isInRange = range ? index >= range[0] && index <= range[1] : false;
          const height = `${Math.max(8, (value / maxValue) * 100)}%`;

          return (
            <div className="bar-slot" key={`${index}-${value}-${step.type}`}>
              <div
                className={[
                  'array-bar',
                  isHighlighted ? 'is-highlighted' : '',
                  isPivot ? 'is-pivot' : '',
                  isInRange ? 'is-in-range' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ height }}
              >
                {showValues && <span>{value}</span>}
              </div>
              <span className="bar-index">{index + 1}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
