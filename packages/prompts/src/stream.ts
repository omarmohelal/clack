import { stripVTControlCharacters as strip, styleText } from 'node:util';
import { S_BAR, S_ERROR, S_INFO, S_STEP_SUBMIT, S_SUCCESS, S_WARN } from './common.js';
import type { LogMessageOptions } from './log.js';

const prefix = `${styleText('gray', S_BAR)}  `;

// TODO (43081j): this currently doesn't support custom `output` writables
// because we rely on `columns` existing (i.e. `process.stdout.columns).
//
// If we want to support `output` being passed in, we will need to use
// a condition like `if (output insance Writable)` to check if it has columns
/**
 * Write log messages as text chunks arrive. Unlike `log`, these methods take
 * a synchronous or asynchronous iterable of strings.
 *
 * Streaming uses `process.stdout` and its terminal width. Await a method before
 * writing the next message if the output must stay in order.
 *
 * @example
 * ```ts
 * await stream.info(['Checking files… ', 'done.']);
 * ```
 */
export const stream = {
	/** Write chunks with an optional `symbol` at the start of the message. */
	message: async (
		iterable: Iterable<string> | AsyncIterable<string>,
		{ symbol = styleText('gray', S_BAR) }: LogMessageOptions = {}
	) => {
		process.stdout.write(`${styleText('gray', S_BAR)}\n${symbol}  `);
		let lineWidth = 3;
		for await (const chunk of iterable) {
			for (const [index, line] of chunk.split('\n').entries()) {
				// A newline starts a new row, so only the text after it counts
				// towards the width of that row
				if (index > 0) {
					process.stdout.write(`\n${prefix}`);
					lineWidth = 3;
				}
				if (line === '') {
					continue;
				}
				const lineLength = strip(line).length;
				if (index > 0 || lineWidth + lineLength < process.stdout.columns) {
					lineWidth += lineLength;
					process.stdout.write(line);
				} else {
					process.stdout.write(`\n${prefix}${line.trimStart()}`);
					lineWidth = 3 + strip(line.trimStart()).length;
				}
			}
		}
		process.stdout.write('\n');
	},
	/** Stream a message with the informational symbol. */
	info: (iterable: Iterable<string> | AsyncIterable<string>) => {
		return stream.message(iterable, { symbol: styleText('blue', S_INFO) });
	},
	/** Stream a message with the success symbol. */
	success: (iterable: Iterable<string> | AsyncIterable<string>) => {
		return stream.message(iterable, { symbol: styleText('green', S_SUCCESS) });
	},
	/** Stream a message with the step symbol. */
	step: (iterable: Iterable<string> | AsyncIterable<string>) => {
		return stream.message(iterable, { symbol: styleText('green', S_STEP_SUBMIT) });
	},
	/** Stream a message with the warning symbol. */
	warn: (iterable: Iterable<string> | AsyncIterable<string>) => {
		return stream.message(iterable, { symbol: styleText('yellow', S_WARN) });
	},
	/** Alias for `stream.warn()`. */
	warning: (iterable: Iterable<string> | AsyncIterable<string>) => {
		return stream.warn(iterable);
	},
	/** Stream a message with the error symbol. */
	error: (iterable: Iterable<string> | AsyncIterable<string>) => {
		return stream.message(iterable, { symbol: styleText('red', S_ERROR) });
	},
};
