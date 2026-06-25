import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';

interface StepPlayerProps {
  currentIndex: number;
  isPlaying: boolean;
  speedMs: number;
  totalSteps: number;
  onNext(): void;
  onPrevious(): void;
  onReset(): void;
  onSpeedChange(speedMs: number): void;
  onTogglePlay(): void;
}

export function StepPlayer({
  currentIndex,
  isPlaying,
  speedMs,
  totalSteps,
  onNext,
  onPrevious,
  onReset,
  onSpeedChange,
  onTogglePlay,
}: StepPlayerProps) {
  const hasSteps = totalSteps > 0;
  const isAtStart = currentIndex <= 0;
  const isAtEnd = currentIndex >= totalSteps - 1;

  return (
    <section className="step-player" aria-label="播放控制">
      <div className="step-player__buttons">
        <button aria-label="重置" className="icon-button" disabled={!hasSteps || isAtStart} onClick={onReset} type="button">
          <RotateCcw aria-hidden="true" size={18} />
        </button>
        <button
          aria-label="上一步"
          className="icon-button"
          disabled={!hasSteps || isAtStart}
          onClick={onPrevious}
          type="button"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <button
          aria-label={isPlaying ? '暂停' : '播放'}
          className="icon-button icon-button--primary"
          disabled={totalSteps <= 1}
          onClick={onTogglePlay}
          type="button"
        >
          {isPlaying ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
        </button>
        <button
          aria-label="下一步"
          className="icon-button"
          disabled={!hasSteps || isAtEnd}
          onClick={onNext}
          type="button"
        >
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </div>

      <div className="step-counter" aria-label="当前步骤">
        <strong>{hasSteps ? currentIndex + 1 : 0}</strong>
        <span>/</span>
        <span>{totalSteps}</span>
      </div>

      <label className="speed-control">
        <span>速度</span>
        <input
          max={2000}
          min={200}
          onChange={(event) => onSpeedChange(Number(event.target.value))}
          step={100}
          type="range"
          value={speedMs}
        />
        <span>{speedMs}ms</span>
      </label>
    </section>
  );
}
