import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link2, Play, RefreshCw, Shuffle } from 'lucide-react';
import { StepPlayer } from './StepPlayer';
import { ComparisonLane } from './ComparisonLane';
import { ComparisonMetricsSidebar } from './ComparisonMetricsSidebar';
import { algorithms, getAlgorithmById } from '../algorithms/registry';
import type { Algorithm, AlgorithmCategory, AlgorithmId, Step } from '../algorithms/types';
import { getNextIndex, getPreviousIndex, getResetIndex } from '../player/playerState';
import { createRandomArray } from '../utils/randomInput';

const categoryLabels: Record<AlgorithmCategory, string> = {
  sort: '排序',
  backtrack: '回溯',
  recursion: '递归',
};

type MessageLevel = 'error' | 'warning' | 'info' | 'success';

interface LocalMessage {
  level: MessageLevel;
  text: string;
}

interface BuildResult {
  steps: Step[];
  ok: boolean;
  error?: LocalMessage;
}

function buildSide(algorithm: Algorithm, rawInput: string): BuildResult {
  const validation = algorithm.validateInput(rawInput);
  if (!validation.ok) {
    return {
      steps: [],
      ok: false,
      error: { level: validation.level, text: `${algorithm.name}: ${validation.message}` },
    };
  }
  return { steps: algorithm.generateSteps(validation.value), ok: true };
}

function getAlgorithmsByCategory(category: AlgorithmCategory): Algorithm[] {
  return algorithms.filter((alg) => alg.category === category);
}

export function ComparisonView() {
  const [category, setCategory] = useState<AlgorithmCategory>('sort');
  const categoryAlgs = useMemo(() => getAlgorithmsByCategory(category), [category]);

  const [idA, setIdA] = useState<AlgorithmId>(() => {
    const algs = getAlgorithmsByCategory('sort');
    return algs[0]?.id ?? 'bubble-sort';
  });
  const [idB, setIdB] = useState<AlgorithmId>(() => {
    const algs = getAlgorithmsByCategory('sort');
    return algs[1]?.id ?? algs[0]?.id ?? 'bubble-sort';
  });
  const [rawInput, setRawInput] = useState<string>(() => {
    const algs = getAlgorithmsByCategory('sort');
    return algs[0]?.defaultInput ?? '';
  });

  const algorithmA = useMemo(() => getAlgorithmById(idA), [idA]);
  const algorithmB = useMemo(() => getAlgorithmById(idB), [idB]);

  const handleCategoryChange = useCallback((cat: AlgorithmCategory) => {
    setCategory(cat);
    const algs = getAlgorithmsByCategory(cat);
    if (algs.length === 0) {
      setStepsA([]);
      setStepsB([]);
      setIndexA(getResetIndex());
      setIndexB(getResetIndex());
      setIsPlaying(false);
      return;
    }
    setIdA(algs[0].id);
    setIdB(algs[1]?.id ?? algs[0].id);
    setRawInput(algs[0].defaultInput);
    setStepsA([]);
    setStepsB([]);
    setIndexA(getResetIndex());
    setIndexB(getResetIndex());
    setIsPlaying(false);
  }, []);

  const [stepsA, setStepsA] = useState<Step[]>([]);
  const [stepsB, setStepsB] = useState<Step[]>([]);
  const [indexA, setIndexA] = useState(0);
  const [indexB, setIndexB] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);
  const [message, setMessage] = useState<LocalMessage>({ level: 'info', text: '已加载默认输入。' });

  const indexARef = useRef(indexA);
  indexARef.current = indexA;
  const indexBRef = useRef(indexB);
  indexBRef.current = indexB;

  const regenerateWith = useCallback(
    (algorithmAId: AlgorithmId, algorithmBId: AlgorithmId, input: string, successText: string) => {
      const a = getAlgorithmById(algorithmAId);
      const b = getAlgorithmById(algorithmBId);
      const aResult = buildSide(a, input);
      const bResult = buildSide(b, input);
      if (!aResult.ok) {
        setMessage(aResult.error ?? { level: 'error', text: '输入无效。' });
        return;
      }
      if (!bResult.ok) {
        setMessage(bResult.error ?? { level: 'error', text: '输入无效。' });
        return;
      }
      setStepsA(aResult.steps);
      setStepsB(bResult.steps);
      setIndexA(getResetIndex());
      setIndexB(getResetIndex());
      setIsPlaying(false);
      setMessage({ level: 'success', text: successText });
    },
    [],
  );

  useLayoutEffect(() => {
    setStepsA([]);
    setStepsB([]);
    setIndexA(getResetIndex());
    setIndexB(getResetIndex());
    setIsPlaying(false);

    const a = getAlgorithmById(idA);
    const b = getAlgorithmById(idB);
    if (a.category !== b.category) {
      setMessage({ level: 'error', text: '两个算法必须属于同一类别。' });
      return;
    }
    setRawInput(a.defaultInput);
    const aResult = buildSide(a, a.defaultInput);
    const bResult = buildSide(b, b.defaultInput);
    if (aResult.ok && bResult.ok) {
      setStepsA(aResult.steps);
      setStepsB(bResult.steps);
      setMessage({ level: 'info', text: `已加载 ${a.name} 的默认输入。` });
    } else {
      setMessage(aResult.error ?? bResult.error ?? { level: 'error', text: '输入无效。' });
    }
  }, [idA, idB]);

  const handleGenerate = useCallback(() => {
    regenerateWith(
      idA,
      idB,
      rawInput,
      `已生成步骤：A ${stepsA.length === 0 ? '?' : stepsA.length} 步，B ${stepsB.length === 0 ? '?' : stepsB.length} 步。`,
    );
  }, [idA, idB, rawInput, stepsA.length, stepsB.length, regenerateWith]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (stepsA.length === 0 && stepsB.length === 0) return undefined;

    const aDone = stepsA.length === 0 || indexARef.current >= stepsA.length - 1;
    const bDone = stepsB.length === 0 || indexBRef.current >= stepsB.length - 1;
    if (aDone && bDone) {
      setIsPlaying(false);
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const aCur = indexARef.current;
      const bCur = indexBRef.current;
      const aFinished = stepsA.length === 0 || aCur >= stepsA.length - 1;
      const bFinished = stepsB.length === 0 || bCur >= stepsB.length - 1;
      if (aFinished && bFinished) {
        setIsPlaying(false);
        return;
      }
      if (!aFinished) setIndexA(getNextIndex(aCur, stepsA.length));
      if (!bFinished) setIndexB(getNextIndex(bCur, stepsB.length));
    }, speedMs);

    return () => window.clearInterval(intervalId);
  }, [isPlaying, speedMs, stepsA.length, stepsB.length]);

  const handleInputChange = useCallback((value: string) => {
    setRawInput(value);
    setIsPlaying(false);
    setMessage({ level: 'info', text: '输入已修改，点击「应用输入」生效。' });
  }, []);

  const handleUseDefault = useCallback(() => {
    setRawInput(algorithmA.defaultInput);
    regenerateWith(idA, idB, algorithmA.defaultInput, `已加载 ${algorithmA.name} 的默认输入。`);
  }, [algorithmA, idA, idB, regenerateWith]);

  const handleUseRandom = useCallback(() => {
    if (algorithmA.category === 'sort') {
      const random = createRandomArray(12).join(', ');
      setRawInput(random);
      regenerateWith(idA, idB, random, '已生成随机数组。');
    } else {
      setRawInput(algorithmA.defaultInput);
      regenerateWith(idA, idB, algorithmA.defaultInput, '已使用默认规模。');
    }
  }, [algorithmA, idA, idB, regenerateWith]);

  const handleTogglePlay = useCallback(() => {
    if (stepsA.length <= 1 && stepsB.length <= 1) return;
    if (!isPlaying) {
      const aDone = stepsA.length === 0 || indexA >= stepsA.length - 1;
      const bDone = stepsB.length === 0 || indexB >= stepsB.length - 1;
      if (aDone && bDone) {
        setIndexA(getResetIndex());
        setIndexB(getResetIndex());
      }
    }
    setIsPlaying((playing) => !playing);
  }, [indexA, indexB, isPlaying, stepsA.length, stepsB.length]);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setIndexA((i) => getNextIndex(i, stepsA.length));
    setIndexB((i) => getNextIndex(i, stepsB.length));
  }, [stepsA.length, stepsB.length]);

  const handlePrevious = useCallback(() => {
    setIsPlaying(false);
    setIndexA((i) => getPreviousIndex(i));
    setIndexB((i) => getPreviousIndex(i));
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setIndexA(getResetIndex());
    setIndexB(getResetIndex());
  }, []);

  const currentA = stepsA[indexA];
  const currentB = stepsB[indexB];

  const minTotal = Math.max(1, Math.min(stepsA.length, stepsB.length));
  const sharedPlayerIndex = Math.max(0, Math.min(indexA, indexB, minTotal - 1));
  const sharedPlayerTotal = minTotal;

  const inputLabel =
    algorithmA.category === 'sort'
      ? '数组输入'
      : algorithmA.id === 'n-queens'
        ? '棋盘规模 N'
        : '圆盘数量';

  const hasMultipleAlgs = categoryAlgs.length >= 2;

  return (
    <section className="comparison-view" aria-label="算法对比">
      <header className="comparison-header">
        <div className="comparison-header__row">
          <div className="category-toggle" role="tablist" aria-label="对比类别">
            {(['sort', 'backtrack', 'recursion'] as AlgorithmCategory[]).map((cat) => (
              <button
                aria-pressed={category === cat}
                className={`view-toggle__button${category === cat ? ' is-active' : ''}`}
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                type="button"
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>

          <span className="sync-badge" aria-label="播放模式">
            <Link2 aria-hidden="true" size={16} />
            同步播放
          </span>
        </div>

        <div className="comparison-header__row comparison-header__row--pickers">
          <label className="field-group">
            <span>算法 A</span>
            <select
              onChange={(event) => {
                const newA = event.target.value as AlgorithmId;
                if (newA === idB) {
                  setIdB(idA);
                }
                setIdA(newA);
              }}
              value={idA}
            >
              {categoryAlgs.map((alg) => (
                <option key={alg.id} value={alg.id}>
                  {alg.name}
                </option>
              ))}
            </select>
          </label>

          <span className="vs-divider" aria-hidden="true">
            VS
          </span>

          <label className="field-group">
            <span>算法 B</span>
            <select
              disabled={!hasMultipleAlgs}
              onChange={(event) => setIdB(event.target.value as AlgorithmId)}
              value={idB}
            >
              {categoryAlgs
                .filter((alg) => alg.id !== idA)
                .map((alg) => (
                  <option key={alg.id} value={alg.id}>
                    {alg.name}
                  </option>
                ))}
            </select>
          </label>

          <label className="field-group comparison-header__input">
            <span>{inputLabel}</span>
            <input
              inputMode={algorithmA.category === 'sort' ? 'text' : 'numeric'}
              min={algorithmA.category === 'sort' ? undefined : 1}
              max={algorithmA.category === 'sort' ? undefined : 8}
              onChange={(event) => handleInputChange(event.target.value)}
              placeholder={algorithmA.defaultInput}
              type={algorithmA.category === 'sort' ? 'text' : 'number'}
              value={rawInput}
            />
          </label>

          <div className="comparison-header__actions">
            <button className="secondary-button" onClick={handleUseDefault} type="button">
              <RefreshCw aria-hidden="true" size={16} />
              示例
            </button>
            <button className="secondary-button" onClick={handleUseRandom} type="button">
              <Shuffle aria-hidden="true" size={16} />
              {algorithmA.category === 'sort' ? '随机数组' : '默认规模'}
            </button>
            <button className="primary-button" onClick={handleGenerate} type="button">
              <Play aria-hidden="true" size={17} />
              应用输入
            </button>
          </div>
        </div>

        {!hasMultipleAlgs && (
          <p className="input-message input-message--info">
            当前类别「{categoryLabels[category]}」下仅 {categoryAlgs.length} 个算法，对比无明显差异。
            建议切换到「排序」对比冒泡排序与快速排序。
          </p>
        )}

        {message.text && (
          <p
            className={`input-message input-message--${message.level}`}
            role={message.level === 'error' ? 'alert' : 'status'}
          >
            {message.text}
          </p>
        )}
      </header>

      <div className="comparison-main">
        <div className="comparison-lanes">
          <ComparisonLane
            side="a"
            algorithm={algorithmA}
            step={currentA}
            currentIndex={indexA}
            totalSteps={stepsA.length}
          />
          <ComparisonLane
            side="b"
            algorithm={algorithmB}
            step={currentB}
            currentIndex={indexB}
            totalSteps={stepsB.length}
          />
        </div>

        <ComparisonMetricsSidebar
          category={category}
          stepsA={stepsA}
          stepsB={stepsB}
          nameA={algorithmA.name}
          nameB={algorithmB.name}
        />
      </div>

      <section className="comparison-player">
        <StepPlayer
          currentIndex={sharedPlayerIndex}
          isPlaying={isPlaying}
          speedMs={speedMs}
          totalSteps={sharedPlayerTotal}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onReset={handleReset}
          onSpeedChange={setSpeedMs}
          onTogglePlay={handleTogglePlay}
        />
      </section>
    </section>
  );
}
