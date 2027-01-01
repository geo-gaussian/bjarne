import { test } from 'bun:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	loadProjectConfig,
	PLACEHOLDER_TICKET_KEY,
	PROCESS_PROFILES,
	requireTicketKey,
	validateProjectConfig,
} from '../scripts/project-config.mjs';

const moduleRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectPath = path.join(moduleRoot, 'project.yaml');
const scriptPath = path.join(moduleRoot, 'scripts/validate-project.mts');

function runCli(args: string[] = []) {
	return spawnSync(process.execPath, [scriptPath, ...args], {
		cwd: moduleRoot,
		encoding: 'utf8',
	});
}

test('loads the repository project configuration', () => {
	const config = loadProjectConfig(projectPath);
	assert.deepEqual(config, {
		schemaVersion: 1,
		ticketKey: 'BJRN',
		processProfile: 'seed',
		modules: {
			panini: {
				version: 'v0.5.0',
				configuration: { files: ['panini.yaml'] },
			},
		},
	});
});

test('accepts valid process profiles and ticket keys', () => {
	for (const processProfile of PROCESS_PROFILES) {
		assert.deepEqual(
			validateProjectConfig({ 'schema-version': 1, 'ticket-key': 'ABC12', 'process-profile': processProfile }),
			{ schemaVersion: 1, ticketKey: 'ABC12', processProfile },
		);
	}
});

test('rejects invalid structure, keys and values', () => {
	assert.throws(() => validateProjectConfig([]), /expected a mapping/);
	assert.throws(
		() => validateProjectConfig({ 'schema-version': 1, 'ticket-key': 'ABC', 'process-profile': 'seed', extra: true }),
		/unknown key\(s\): extra/,
	);
	assert.throws(
		() => validateProjectConfig({ 'schema-version': 1, 'ticket-key': 'ABC' }),
		/missing key\(s\): process-profile/,
	);
	assert.throws(
		() => validateProjectConfig({ 'schema-version': 2, 'ticket-key': 'ABC', 'process-profile': 'seed' }),
		/"schema-version" must be 1/,
	);
	for (const invalidKey of ['A', 'abc', '1ABC', 'ABC-DEF', 'ABCDEFG']) {
		assert.throws(
			() => validateProjectConfig({ 'schema-version': 1, 'ticket-key': invalidKey, 'process-profile': 'seed' }),
			/"ticket-key"/,
		);
	}
	assert.throws(
		() => validateProjectConfig({ 'schema-version': 1, 'ticket-key': 'ABC', 'process-profile': 'unknown' }),
		/"process-profile"/,
	);
});

test('validates optional module declarations and configuration', () => {
	const config = validateProjectConfig({
		'schema-version': 1,
		'ticket-key': 'ABC',
		'process-profile': 'active',
		modules: {
			panini: {
				version: 'v0.5.0',
				configuration: {
					files: ['config/panini.yaml', './panini.yaml'],
					settings: { words: ['projectterm'] },
					'spell-overrides': { words: ['anotherterm'] },
				},
			},
			tsutomu: { version: 'v0.1.0-beta.1+build' },
		},
	});
	assert.deepEqual(config.modules, {
		panini: {
			version: 'v0.5.0',
			configuration: {
				files: ['config/panini.yaml', 'panini.yaml'],
				settings: { words: ['projectterm'] },
				'spell-overrides': { words: ['anotherterm'] },
			},
		},
		tsutomu: { version: 'v0.1.0-beta.1+build' },
	});
});

test('rejects invalid module declarations and configuration', () => {
	const base = { 'schema-version': 1, 'ticket-key': 'ABC', 'process-profile': 'seed' };
	const invalidCases: Array<[Record<string, unknown>, RegExp]> = [
		[{ ...base, modules: [] }, /"modules" must be a mapping/],
		[{ ...base, modules: { 'Bad-Name': { version: 'v0.1.0' } } }, /invalid module name "Bad-Name"/],
		[{ ...base, modules: { panini: [] } }, /"modules\.panini" must be a mapping/],
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', extra: true } } },
			/unknown key\(s\) in modules\.panini: extra/,
		],
		[{ ...base, modules: { panini: {} } }, /missing key\(s\) in modules\.panini: version/],
		[{ ...base, modules: { panini: { version: 'main' } } }, /"modules\.panini\.version" must be an exact release tag/],
		[{ ...base, modules: { panini: { version: 1 } } }, /"modules\.panini\.version" must be an exact release tag/],
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: [] } } },
			/"modules\.panini\.configuration" must be a mapping/,
		],
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: { files: 'panini.yaml' } } } },
			/"modules\.panini\.configuration\.files" must be a list of relative paths/,
		],
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: { files: [1] } } } },
			/"modules\.panini\.configuration\.files" must be a list of relative paths/,
		],
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: { files: ['../escape.yaml'] } } } },
			/Invalid modules\.panini\.configuration\.files path: path must stay inside the repository/,
		],
		...['/absolute', '', 'a\\b'].map((invalidPath): [Record<string, unknown>, RegExp] => [
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: { files: [invalidPath] } } } },
			/Invalid modules\.panini\.configuration\.files path: expected a relative POSIX path/,
		]),
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: { files: ['.'] } } } },
			/Invalid modules\.panini\.configuration\.files path: path must stay inside the repository/,
		],
		[
			{ ...base, modules: { panini: { version: 'v0.1.0', configuration: { settings: [] } } } },
			/"modules\.panini\.configuration\.settings" must be a mapping/,
		],
	];
	for (const [raw, pattern] of invalidCases) {
		assert.throws(() => validateProjectConfig(raw), pattern);
	}
});

test('requires a real ticket key when requested', () => {
	const placeholder = validateProjectConfig({
		'schema-version': 1,
		'ticket-key': PLACEHOLDER_TICKET_KEY,
		'process-profile': 'seed',
	});
	assert.throws(() => requireTicketKey(placeholder), /still CHANGE-ME/);
	const real = validateProjectConfig({ 'schema-version': 1, 'ticket-key': 'ABC', 'process-profile': 'seed' });
	assert.equal(requireTicketKey(real), 'ABC');
});

test('rejects missing and malformed project configuration files', async () => {
	const tempDir = await mkdtemp(path.join(os.tmpdir(), 'project-config-'));
	try {
		const missing = path.join(tempDir, 'missing.yaml');
		assert.throws(() => loadProjectConfig(missing), /Project configuration file not found/);

		const invalidYaml = path.join(tempDir, 'invalid.yaml');
		await writeFile(
			invalidYaml,
			readFileSync(path.join(moduleRoot, 'tests/fixtures/project-config/invalid.yaml'), 'utf8'),
		);
		assert.throws(() => loadProjectConfig(invalidYaml), /Invalid project configuration YAML/);

		const mappingInvalid = path.join(tempDir, 'mapping.yaml');
		await writeFile(
			mappingInvalid,
			readFileSync(path.join(moduleRoot, 'tests/fixtures/project-config/mapping.yaml'), 'utf8'),
		);
		assert.throws(() => loadProjectConfig(mappingInvalid), /expected a mapping/);
	} finally {
		await rm(tempDir, { recursive: true, force: true });
	}
});

test('validates through the CLI and accepts the real ticket key', () => {
	const valid = runCli();
	assert.equal(valid.status, 0, valid.stderr);
	assert.match(valid.stdout, /Valid project configuration: project\.yaml/);

	const required = runCli(['--require-ticket-key']);
	assert.equal(required.status, 0, required.stderr);
	assert.match(required.stdout, /Valid project configuration: project\.yaml/);
});
