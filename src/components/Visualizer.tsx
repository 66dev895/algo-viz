import { Inbox } from 'lucide-react';
import type { Algorithm, Step } from '../algorithms/types';
import { BarRenderer } from './visuals/BarRenderer';
import { BoardRenderer } from './visuals/BoardRenderer';
import { TowerRenderer } from './visuals/TowerRenderer';

interface VisualizerProps {
  algorithm: Algorithm;
  step?: Step;
}

export function Visualizer({ algorithm, step }: VisualizerProps) {
  if (!step) {
    return (
      <section className="visual-stage visual-stage--empty" aria-label="可视化画布">
        <div className="visual-empty" role="status">
          <Inbox aria-hidden="true" className="visual-empty__icon" size={48} />
          <p className="visual-empty__title">等待生成步骤</p>
          <p className="visual-empty__hint">
            在上方输入数据，然后点击「应用输入」即可开始演示 {algorithm.name} 的执行过程。
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="visual-stage" aria-label="可视化画布">
      {algorithm.category === 'sort' && <BarRenderer step={step} />}
      {algorithm.category === 'backtrack' && <BoardRenderer step={step} />}
      {algorithm.category === 'recursion' && <TowerRenderer step={step} />}
    </section>
  );
}
