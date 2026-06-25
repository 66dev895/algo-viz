import type { Step, TowerSnapshot } from '../../algorithms/types';

interface TowerRendererProps {
  step: Step;
}

export function TowerRenderer({ step }: TowerRendererProps) {
  const snapshot = step.snapshot as TowerSnapshot;
  const allDisks = snapshot.pegs.flat();
  const maxDisk = Math.max(...allDisks, 1);
  const highlightedPegs = new Set(step.highlights?.pegs ?? []);
  const highlightedDisks = new Set(step.highlights?.disks ?? []);

  return (
    <div className="tower-renderer" role="img" aria-label="汉诺塔圆盘">
      {snapshot.pegs.map((peg, pegIndex) => (
        <div className={`tower-peg${highlightedPegs.has(pegIndex) ? ' is-highlighted' : ''}`} key={pegIndex}>
          <div className="tower-peg__stack">
            {peg.map((disk) => {
              const width = `${34 + (disk / maxDisk) * 58}%`;
              return (
                <div
                  className={`tower-disk${highlightedDisks.has(disk) ? ' is-highlighted' : ''}`}
                  key={disk}
                  style={{ width }}
                >
                  {disk}
                </div>
              );
            })}
          </div>
          <span className="tower-peg__label">{['A', 'B', 'C'][pegIndex]}</span>
        </div>
      ))}
    </div>
  );
}
