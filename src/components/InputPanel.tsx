import { AlertCircle, Play, RefreshCw, Shuffle } from 'lucide-react';
import type { AppMessage } from '../App';
import type { Algorithm } from '../algorithms/types';

interface InputPanelProps {
  algorithm: Algorithm;
  rawInput: string;
  message: AppMessage;
  onGenerate(): void;
  onRawInputChange(value: string): void;
  onUseDefault(): void;
  onUseRandom(): void;
}

export function InputPanel({
  algorithm,
  rawInput,
  message,
  onGenerate,
  onRawInputChange,
  onUseDefault,
  onUseRandom,
}: InputPanelProps) {
  const isSort = algorithm.category === 'sort';
  const inputLabel = isSort ? '数组输入' : algorithm.id === 'n-queens' ? '棋盘规模 N' : '圆盘数量';

  return (
    <section className="input-panel" aria-label="输入控制">
      <label className="field-group">
        <span>{inputLabel}</span>
        <input
          inputMode={isSort ? 'text' : 'numeric'}
          min={isSort ? undefined : 1}
          max={isSort ? undefined : 8}
          onChange={(event) => onRawInputChange(event.target.value)}
          placeholder={algorithm.defaultInput}
          type={isSort ? 'text' : 'number'}
          value={rawInput}
        />
      </label>

      <div className="input-actions">
        <button className="secondary-button" onClick={onUseDefault} type="button">
          <RefreshCw aria-hidden="true" size={16} />
          示例
        </button>
        <button className="secondary-button" onClick={onUseRandom} type="button">
          <Shuffle aria-hidden="true" size={16} />
          {isSort ? '随机数组' : '默认规模'}
        </button>
        <button className="primary-button" onClick={onGenerate} type="button">
          <Play aria-hidden="true" size={17} />
          应用输入
        </button>
      </div>

      <p className={`input-message input-message--${message.level}`} role={message.level === 'error' ? 'alert' : 'status'}>
        <AlertCircle aria-hidden="true" size={16} />
        {message.text}
      </p>
    </section>
  );
}
