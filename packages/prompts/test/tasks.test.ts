import { stripVTControlCharacters } from 'node:util';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import * as prompts from '../src/index.js';
import { MockWritable } from './test-utils.js';

describe('tasks', () => {
	let output: MockWritable;

	beforeEach(() => {
		output = new MockWritable();
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	test('stops the spinner and rethrows when a task throws', async () => {
		const next = vi.fn();

		const result = prompts.tasks(
			[
				{
					title: 'Installing',
					task: async () => {
						throw new Error('install failed');
					},
				},
				{ title: 'Building', task: next },
			],
			{ output }
		);

		await expect(result).rejects.toThrow('install failed');
		expect(vi.getTimerCount()).toBe(0);
		expect(stripVTControlCharacters(output.buffer.join(''))).toContain(
			`${prompts.S_STEP_ERROR}  Installing`
		);
		expect(next).not.toHaveBeenCalled();
	});
});
