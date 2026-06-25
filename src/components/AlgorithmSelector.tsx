import type { Algorithm, AlgorithmCategory, AlgorithmId } from '../algorithms/types';

const categoryLabels: Record<AlgorithmCategory, string> = {
  sort: '排序',
  backtrack: '回溯',
  recursion: '递归',
};

interface AlgorithmSelectorProps {
  algorithms: Algorithm[];
  selectedAlgorithmId: AlgorithmId;
  onSelect(id: AlgorithmId): void;
}

export function AlgorithmSelector({ algorithms, selectedAlgorithmId, onSelect }: AlgorithmSelectorProps) {
  return (
    <aside className="algorithm-rail" aria-label="算法列表">
      <div className="rail-heading">
        <p className="eyebrow">Algorithms</p>
        <h2>算法库</h2>
      </div>

      <div className="algorithm-list">
        {algorithms.map((algorithm) => {
          const isActive = algorithm.id === selectedAlgorithmId;
          const summary = algorithm.description.split('\n')[0];
          return (
            <button
              aria-pressed={isActive}
              className={`algorithm-card${isActive ? ' is-active' : ''}`}
              key={algorithm.id}
              onClick={() => onSelect(algorithm.id)}
              type="button"
            >
              <span className="algorithm-card__topline">
                <span>{categoryLabels[algorithm.category]}</span>
                <span>{algorithm.difficulty}</span>
              </span>
              <strong>{algorithm.name}</strong>
              <span className="algorithm-card__description">{summary}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
