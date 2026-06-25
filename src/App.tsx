import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlgorithmSelector } from './components/AlgorithmSelector';
import { ComparisonView } from './components/ComparisonView';
import { InfoPanel } from './components/InfoPanel';
import { InputPanel } from './components/InputPanel';
import { StepPlayer } from './components/StepPlayer';
import { Visualizer } from './components/Visualizer';
import { algorithms, getAlgorithmById } from './algorithms/registry';
import type { Algorithm, AlgorithmId, Step, ValidationLevel } from './algorithms/types';
import { getNextIndex, getPreviousIndex, getResetIndex } from './player/playerState';
import { createRandomArray } from './utils/randomInput';

type MessageLevel = ValidationLevel | 'info' | 'success';

export interface AppMessage {
  level: MessageLevel;
  text: string;
}

function buildSteps(algorithm: Algorithm, rawInput: string): { message: AppMessage; steps: Step[] } {
  const validation = algorithm.validateInput(rawInput);
  if (!validation.ok) {
    return {
      message: { level: validation.level, text: validation.message },
      steps: [],
    };
  }

  const steps = algorithm.generateSteps(validation.value);
  return {
    message: { level: 'success', text: `已生成 ${steps.length} 个步骤。` },
    steps,
  };
}

const initialAlgorithmId: AlgorithmId = 'bubble-sort';
const initialAlgorithm = getAlgorithmById(initialAlgorithmId);
const initialBuild = buildSteps(initialAlgorithm, initialAlgorithm.defaultInput);

type ViewMode = 'single' | 'compare';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [selectedAlgorithmId, setSelectedAlgorithmId] = useState<AlgorithmId>(initialAlgorithmId);
  const [rawInput, setRawInput] = useState(initialAlgorithm.defaultInput);
  const [steps, setSteps] = useState<Step[]>(initialBuild.steps);
  const [currentIndex, setCurrentIndex] = useState(getResetIndex());
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);
  const [message, setMessage] = useState<AppMessage>(initialBuild.message);

  const selectedAlgorithm = useMemo(() => getAlgorithmById(selectedAlgorithmId), [selectedAlgorithmId]);
  const currentStep = steps[currentIndex];
  const currentIndexRef = useRef(currentIndex);
  currentIndexRef.current = currentIndex;

  useEffect(() => {
    if (!isPlaying || steps.length <= 1) return undefined;
    if (currentIndexRef.current >= steps.length - 1) {
      setIsPlaying(false);
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const current = currentIndexRef.current;
      if (current >= steps.length - 1) {
        setIsPlaying(false);
        return;
      }
      setCurrentIndex(getNextIndex(current, steps.length));
    }, speedMs);

    return () => window.clearInterval(intervalId);
  }, [isPlaying, speedMs, steps.length]);

  const applyInput = useCallback((algorithm: Algorithm, nextInput: string) => {
    const result = buildSteps(algorithm, nextInput);
    setRawInput(nextInput);
    setSteps(result.steps);
    setCurrentIndex(getResetIndex());
    setIsPlaying(false);
    setMessage(result.message);
  }, []);

  const handleSelectAlgorithm = useCallback(
    (id: AlgorithmId) => {
      const algorithm = getAlgorithmById(id);
      setSelectedAlgorithmId(id);
      applyInput(algorithm, algorithm.defaultInput);
    },
    [applyInput],
  );

  const handleGenerateSteps = useCallback(() => {
    applyInput(selectedAlgorithm, rawInput);
  }, [applyInput, rawInput, selectedAlgorithm]);

  const handleRawInputChange = useCallback((value: string) => {
    setRawInput(value);
    setIsPlaying(false);
    setMessage({ level: 'info', text: '输入已修改，点击「应用输入」生效。' });
  }, []);

  const handleUseDefault = useCallback(() => {
    applyInput(selectedAlgorithm, selectedAlgorithm.defaultInput);
  }, [applyInput, selectedAlgorithm]);

  const handleUseRandom = useCallback(() => {
    const nextInput =
      selectedAlgorithm.category === 'sort' ? createRandomArray(12).join(', ') : selectedAlgorithm.defaultInput;
    applyInput(selectedAlgorithm, nextInput);
  }, [applyInput, selectedAlgorithm]);

  const handleTogglePlay = useCallback(() => {
    if (steps.length <= 1) return;
    if (!isPlaying && currentIndex >= steps.length - 1) {
      setCurrentIndex(getResetIndex());
    }
    setIsPlaying((playing) => !playing);
  }, [currentIndex, isPlaying, steps.length]);

  const handlePrevious = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((index) => getPreviousIndex(index));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((index) => getNextIndex(index, steps.length));
  }, [steps.length]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex(getResetIndex());
  }, []);

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-header__title-row">
          <div className="app-header__title-block">
            <p className="eyebrow">Algo Viz</p>
            <h1>算法过程可视化系统</h1>
          </div>
          <div className="view-toggle" role="tablist" aria-label="视图模式">
            <button
              aria-pressed={viewMode === 'single'}
              className={`view-toggle__button${viewMode === 'single' ? ' is-active' : ''}`}
              onClick={() => setViewMode('single')}
              type="button"
            >
              单算法
            </button>
            <button
              aria-pressed={viewMode === 'compare'}
              className={`view-toggle__button${viewMode === 'compare' ? ' is-active' : ''}`}
              onClick={() => setViewMode('compare')}
              type="button"
            >
              算法对比
            </button>
          </div>
        </div>
        <div className="header-stats" aria-label="当前视图摘要">
          {viewMode === 'single' ? (
            <>
              <span>{selectedAlgorithm.name}</span>
              <span>{steps.length} 步</span>
              <span>{currentStep?.type ?? '未生成'}</span>
            </>
          ) : null}
        </div>
      </header>

      {viewMode === 'single' ? (
        <section className="workspace-grid">
          <AlgorithmSelector
            algorithms={algorithms}
            selectedAlgorithmId={selectedAlgorithmId}
            onSelect={handleSelectAlgorithm}
          />

          <section className="main-workspace" aria-label="算法可视化工作区">
            <InputPanel
              algorithm={selectedAlgorithm}
              rawInput={rawInput}
              message={message}
              onGenerate={handleGenerateSteps}
              onRawInputChange={handleRawInputChange}
              onUseDefault={handleUseDefault}
              onUseRandom={handleUseRandom}
            />

            <Visualizer algorithm={selectedAlgorithm} step={currentStep} />

            <StepPlayer
              currentIndex={currentIndex}
              isPlaying={isPlaying}
              speedMs={speedMs}
              totalSteps={steps.length}
              onNext={handleNext}
              onPrevious={handlePrevious}
              onReset={handleReset}
              onSpeedChange={setSpeedMs}
              onTogglePlay={handleTogglePlay}
            />
          </section>

          <InfoPanel algorithm={selectedAlgorithm} step={currentStep} />
        </section>
      ) : (
        <ComparisonView />
      )}
    </main>
  );
}
