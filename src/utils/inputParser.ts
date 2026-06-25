import type { ValidationResult } from '../algorithms/types';

export function parseNumberArrayInput(raw: string): ValidationResult<number[]> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, level: 'error', message: '请输入数组数据。' };
  }

  const startsWithBracket = trimmed.startsWith('[');
  const endsWithBracket = trimmed.endsWith(']');
  if (startsWithBracket !== endsWithBracket) {
    return { ok: false, level: 'error', message: '数组括号必须成对出现。' };
  }

  const normalized = startsWithBracket ? trimmed.slice(1, -1) : trimmed;
  const parts = normalized.split(',').map((part) => part.trim());
  if (parts.some((part) => part.length === 0)) {
    return { ok: false, level: 'error', message: '数组格式错误，请使用逗号分隔数字。' };
  }

  const values = parts.map(Number);
  if (values.some((value) => !Number.isFinite(value))) {
    return { ok: false, level: 'error', message: '数组中只能包含有限数字。' };
  }

  if (values.some((value) => value < 0)) {
    return { ok: false, level: 'error', message: '数组元素不能为负数。' };
  }

  if (values.length > 50) {
    return { ok: false, level: 'warning', message: '数组长度不能超过 50。' };
  }

  return { ok: true, value: values };
}

export function parseIntegerInput(
  raw: string,
  options: { min: number; max: number; label: string },
): ValidationResult<number> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, level: 'error', message: `请输入${options.label}。` };
  }

  const value = Number(trimmed);
  if (!Number.isInteger(value)) {
    return { ok: false, level: 'error', message: `${options.label} 必须是整数。` };
  }
  if (value < options.min) {
    return { ok: false, level: 'error', message: `${options.label} 不能小于 ${options.min}。` };
  }
  if (value > options.max) {
    return { ok: false, level: 'warning', message: `${options.label} 不能大于 ${options.max}。` };
  }
  return { ok: true, value };
}
