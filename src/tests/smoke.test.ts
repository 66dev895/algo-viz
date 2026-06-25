import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import App from '../App';

const actGlobal = globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean };
actGlobal.IS_REACT_ACT_ENVIRONMENT = true;

describe('project scaffold', () => {
  it('has a working test baseline', () => {
    expect('算法过程可视化系统').toContain('算法');
  });

  it('renders the algorithm visualizer shell', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);

    act(() => {
      root.render(React.createElement(React.StrictMode, null, React.createElement(App)));
    });

    expect(container.textContent).toContain('算法过程可视化系统');
    expect(container.textContent).toContain('冒泡排序');
    expect(container.textContent).toContain('快速排序');
    expect(container.textContent).toContain('N 皇后');
    expect(container.textContent).toContain('汉诺塔');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('switches algorithms from the selector', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);

    act(() => {
      root.render(React.createElement(App));
    });

    const quickSortButton = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('快速排序'),
    );
    expect(quickSortButton).toBeDefined();

    act(() => {
      quickSortButton?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const input = container.querySelector('input');
    expect(container.textContent).toContain('快速排序');
    expect(input?.getAttribute('value')).toBe('6, 1, 7, 3, 9');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('switches comparison category without leaving stale algorithm state', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);

    act(() => {
      root.render(React.createElement(App));
    });

    const compareTab = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === '算法对比',
    );
    expect(compareTab).toBeDefined();

    act(() => {
      compareTab?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const select = (label: string): HTMLSelectElement | undefined => {
      const fieldGroups = Array.from(container.querySelectorAll('.field-group'));
      const match = fieldGroups.find((g) => g.textContent?.includes(label));
      return match?.querySelector('select') ?? undefined;
    };

    const selectA = select('算法 A');
    const selectB = select('算法 B');
    expect(selectA?.value).toBe('bubble-sort');
    expect(selectB?.value).toBe('quick-sort');

    const backtrackTab = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === '回溯',
    );
    expect(backtrackTab).toBeDefined();

    act(() => {
      backtrackTab?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const selectAAfterBacktrack = select('算法 A');
    expect(selectAAfterBacktrack?.value).toBe('n-queens');

    const sortTab = Array.from(container.querySelectorAll('button')).find(
      (button) => button.textContent?.trim() === '排序',
    );
    expect(sortTab).toBeDefined();

    act(() => {
      sortTab?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    const selectAAfterSort = select('算法 A');
    const selectBAfterSort = select('算法 B');
    expect(selectAAfterSort?.value).toBe('bubble-sort');
    expect(selectBAfterSort?.value).toBe('quick-sort');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
