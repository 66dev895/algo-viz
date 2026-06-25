import type { BoardSnapshot, Position, Step } from '../../algorithms/types';

interface BoardRendererProps {
  step: Step;
}

function hasPosition(positions: Position[] | undefined, row: number, col: number): boolean {
  return positions?.some((position) => position.row === row && position.col === col) ?? false;
}

export function BoardRenderer({ step }: BoardRendererProps) {
  const snapshot = step.snapshot as BoardSnapshot;
  const cells = Array.from({ length: snapshot.size * snapshot.size }, (_, index) => ({
    row: Math.floor(index / snapshot.size),
    col: index % snapshot.size,
  }));

  return (
    <div
      className="board-renderer"
      role="grid"
      style={{ gridTemplateColumns: `repeat(${snapshot.size}, minmax(0, 1fr))` }}
    >
      {cells.map(({ row, col }) => {
        const hasQueen = hasPosition(snapshot.queens, row, col);
        const isConflict = hasPosition(snapshot.conflicts, row, col);
        const isHighlighted = hasPosition(step.highlights?.cells, row, col);
        const isDarkCell = (row + col) % 2 === 1;

        return (
          <div
            className={[
              'board-cell',
              isDarkCell ? 'is-dark' : 'is-light',
              hasQueen ? 'has-queen' : '',
              isConflict ? 'is-conflict' : '',
              isHighlighted ? 'is-highlighted' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            key={`${row}-${col}`}
            role="gridcell"
          >
            {hasQueen && <span className="queen-piece">Q</span>}
          </div>
        );
      })}
    </div>
  );
}
