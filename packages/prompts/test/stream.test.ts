import { stripVTControlCharacters } from 'node:util';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as prompts from '../src/index.js';

describe('stream', () => {
	const originalColumns = Object.getOwnPropertyDescriptor(process.stdout, 'columns');
	let written: string;

	beforeEach(() => {
		written = '';
		Object.defineProperty(process.stdout, 'columns', { value: 20, configurable: true });
		vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
			written += stripVTControlCharacters(String(chunk));
			return true;
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		if (originalColumns) {
			Object.defineProperty(process.stdout, 'columns', originalColumns);
		} else {
			Reflect.deleteProperty(process.stdout, 'columns');
		}
	});

	const rows = (...lines: string[]) =>
		`${prompts.S_BAR}\n${lines.map((line) => `${prompts.S_BAR}  ${line}`).join('\n')}\n`;

	test('does not repeat the guide when a chunk starts with a newline', async () => {
		await prompts.stream.message(['Summary', '\nAll tests passed']);

		expect(written).toBe(rows('Summary', 'All tests passed'));
	});

	test('only counts the text after a newline towards the line width', async () => {
		await prompts.stream.message(['ab\ncdefghij', 'klm']);

		expect(written).toBe(rows('ab', 'cdefghijklm'));
	});

	test('still wraps at the terminal width after a newline', async () => {
		await prompts.stream.message(['ab\ncdefghij ', 'klmnopqr']);

		expect(written).toBe(rows('ab', 'cdefghij ', 'klmnopqr'));
	});
});
