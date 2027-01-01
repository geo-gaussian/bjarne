import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

export const PROJECT_CONFIG_FILE = 'project.yaml';
export const SCHEMA_VERSION = 1;
export const PLACEHOLDER_TICKET_KEY = 'CHANGE-ME';
export const PROCESS_PROFILES = ['seed', 'active', 'delivery'] as const;
export const RELEASE_TAG_PATTERN = /^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

export type ProcessProfile = (typeof PROCESS_PROFILES)[number];

export interface ProjectModuleConfig {
	version: string;
	configuration?: Record<string, unknown>;
}

export interface ProjectConfig {
	schemaVersion: typeof SCHEMA_VERSION;
	ticketKey: string;
	processProfile: ProcessProfile;
	modules?: Record<string, ProjectModuleConfig>;
}

const PROJECT_KEYS = ['schema-version', 'ticket-key', 'process-profile', 'modules'] as const;
const MODULE_KEYS = ['version', 'configuration'] as const;
const TICKET_KEY_PATTERN = /^[A-Z][A-Z0-9]{1,5}$/;
const MODULE_NAME_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normaliseConfigurationPath(value: unknown, label: string): string {
	if (typeof value !== 'string' || value.length === 0 || value.startsWith('/') || value.includes('\\')) {
		throw new Error(`Invalid ${label}: expected a relative POSIX path.`);
	}
	const segments = value.split('/').filter((segment) => segment.length > 0 && segment !== '.');
	if (segments.length === 0 || segments.includes('..')) {
		throw new Error(`Invalid ${label}: path must stay inside the repository.`);
	}
	return segments.join('/');
}

function validateModuleConfiguration(raw: unknown, moduleName: string, source: string): Record<string, unknown> {
	if (!isRecord(raw)) {
		throw new Error(
			`Invalid project configuration in ${source}: "modules.${moduleName}.configuration" must be a mapping.`,
		);
	}
	const configuration: Record<string, unknown> = { ...raw };
	if ('files' in raw) {
		const files = raw.files;
		if (!Array.isArray(files) || files.some((entry) => typeof entry !== 'string')) {
			throw new Error(
				`Invalid project configuration in ${source}: "modules.${moduleName}.configuration.files" must be a list of relative paths.`,
			);
		}
		configuration.files = files.map((entry) =>
			normaliseConfigurationPath(entry, `modules.${moduleName}.configuration.files path`),
		);
	}
	if ('settings' in raw && !isRecord(raw.settings)) {
		throw new Error(
			`Invalid project configuration in ${source}: "modules.${moduleName}.configuration.settings" must be a mapping.`,
		);
	}
	return configuration;
}

function validateModules(rawModules: unknown, source: string): Record<string, ProjectModuleConfig> {
	if (!isRecord(rawModules)) {
		throw new Error(`Invalid project configuration in ${source}: "modules" must be a mapping.`);
	}
	const modules: Record<string, ProjectModuleConfig> = {};
	for (const moduleName of Object.keys(rawModules).sort()) {
		if (!MODULE_NAME_PATTERN.test(moduleName)) {
			throw new Error(`Invalid project configuration in ${source}: invalid module name "${moduleName}".`);
		}
		const rawModule = rawModules[moduleName];
		if (!isRecord(rawModule)) {
			throw new Error(`Invalid project configuration in ${source}: "modules.${moduleName}" must be a mapping.`);
		}
		const unknownKeys = Object.keys(rawModule).filter(
			(key) => !MODULE_KEYS.includes(key as (typeof MODULE_KEYS)[number]),
		);
		if (unknownKeys.length > 0) {
			throw new Error(
				`Invalid project configuration in ${source}: unknown key(s) in modules.${moduleName}: ${unknownKeys.sort().join(', ')}.`,
			);
		}
		if (!('version' in rawModule)) {
			throw new Error(`Invalid project configuration in ${source}: missing key(s) in modules.${moduleName}: version.`);
		}
		const version = rawModule.version;
		if (typeof version !== 'string' || !RELEASE_TAG_PATTERN.test(version)) {
			throw new Error(
				`Invalid project configuration in ${source}: "modules.${moduleName}.version" must be an exact release tag.`,
			);
		}
		const moduleConfig: ProjectModuleConfig = { version };
		if ('configuration' in rawModule) {
			moduleConfig.configuration = validateModuleConfiguration(rawModule.configuration, moduleName, source);
		}
		modules[moduleName] = moduleConfig;
	}
	return modules;
}

export function validateProjectConfig(raw: unknown, source = PROJECT_CONFIG_FILE): ProjectConfig {
	if (!isRecord(raw)) {
		throw new Error(`Invalid project configuration in ${source}: expected a mapping.`);
	}
	const keys = Object.keys(raw);
	const unknownKeys = keys.filter((key) => !PROJECT_KEYS.includes(key as (typeof PROJECT_KEYS)[number]));
	if (unknownKeys.length > 0) {
		throw new Error(`Invalid project configuration in ${source}: unknown key(s): ${unknownKeys.join(', ')}.`);
	}
	const requiredKeys = PROJECT_KEYS.filter((key) => key !== 'modules');
	const missingKeys = requiredKeys.filter((key) => !(key in raw));
	if (missingKeys.length > 0) {
		throw new Error(`Invalid project configuration in ${source}: missing key(s): ${missingKeys.join(', ')}.`);
	}

	const schemaVersion = raw['schema-version'];
	if (schemaVersion !== SCHEMA_VERSION) {
		throw new Error(`Invalid project configuration in ${source}: "schema-version" must be ${SCHEMA_VERSION}.`);
	}

	const ticketKey = raw['ticket-key'];
	if (typeof ticketKey !== 'string' || (ticketKey !== PLACEHOLDER_TICKET_KEY && !TICKET_KEY_PATTERN.test(ticketKey))) {
		throw new Error(
			`Invalid project configuration in ${source}: "ticket-key" must be ${PLACEHOLDER_TICKET_KEY} or two to six uppercase ASCII letters/digits starting with a letter.`,
		);
	}

	const processProfile = raw['process-profile'];
	if (typeof processProfile !== 'string' || !PROCESS_PROFILES.includes(processProfile as ProcessProfile)) {
		throw new Error(
			`Invalid project configuration in ${source}: "process-profile" must be one of: ${PROCESS_PROFILES.join(', ')}.`,
		);
	}

	const config: ProjectConfig = {
		schemaVersion: SCHEMA_VERSION,
		ticketKey,
		processProfile: processProfile as ProcessProfile,
	};
	if ('modules' in raw) {
		config.modules = validateModules(raw.modules, source);
	}
	return config;
}

export function loadProjectConfig(filePath = path.resolve(process.cwd(), PROJECT_CONFIG_FILE)): ProjectConfig {
	if (!existsSync(filePath)) {
		throw new Error(`Project configuration file not found: ${filePath}`);
	}
	let parsed: unknown;
	try {
		parsed = parse(readFileSync(filePath, 'utf8'), { uniqueKeys: true });
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		throw new Error(`Invalid project configuration YAML in ${filePath}: ${message}`, { cause: error });
	}
	return validateProjectConfig(parsed, filePath);
}

export function requireTicketKey(config: ProjectConfig): string {
	if (config.ticketKey === PLACEHOLDER_TICKET_KEY) {
		throw new Error(
			`Project ticket key is still ${PLACEHOLDER_TICKET_KEY}; replace it in project.yaml before creating tickets.`,
		);
	}
	return config.ticketKey;
}
