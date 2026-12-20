import Ajv2020 from 'ajv/dist/2020';
import evidenceSchema from '../../../../schemas/aas-v1/selection-evidence.schema.json';

export const WORKBENCH_MAX_IMPORT_BYTES = 256 * 1024;
export const WORKBENCH_MAX_JSON_DEPTH = 24;

const DIGEST_PATTERN = /^sha256-[a-f0-9]{64}$/;
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*$/;
const PACKAGE_PATTERN = /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
const VERSION_PATTERN = /^[0-9A-Za-z][0-9A-Za-z.+-]*$/;
const NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._ -]*$/;
const HOSTS = new Set(['codex', 'claude']);
const SCOPES = new Set(['project', 'user']);
const OPERATION_KINDS = new Set(['install', 'replaceManaged', 'removeManaged']);
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

export type WorkbenchArtifactKind = 'stack' | 'plan' | 'evidence';

export interface SelectionEvidenceReview {
  schemaVersion: 1;
  kind: 'aas.selection-evidence';
  digest: string;
  payload: {
    schemaVersion: 1;
    kind: 'aas.selection-evidence.payload';
    project: { schemaVersion: 1; fingerprint: string; commit?: string; files: Array<{ path: string; size: number; sha256: string }> };
    catalog: CatalogIdentity;
    manifestDigest: string;
    dimensions: Array<{ id: string; status: 'applicable' | 'not-applicable'; capabilityIds: string[] }>;
    capabilities: Array<{ id: string; dimensionId: string; status: 'covered' | 'catalog-gap' | 'not-applicable'; evidence: Array<{ path: string; sha256: string }>; selectedSkillIds: string[] }>;
    selectedSkillIds: string[];
    processTrace: { schemaVersion: 1; calls: Array<{ sequence: number; tool: string; attempt: number; input: Record<string, unknown>; output: Record<string, unknown>; canonicalInputBytes: number; canonicalOutputBytes: number; retryOf?: number }> };
    client?: { name: string; version: string; model?: string };
  };
  runtimeObservations?: { schemaVersion: 1; digestScope: 'excluded-from-evidence-digest'; calls: Array<{ sequence: number; durationMicros: number }> };
}

// Compile only the repository-owned schema; imported artifacts cannot supply code or schemas.
const validateEvidenceShape = new Ajv2020({ allErrors: false, strict: true, allowUnionTypes: true, validateFormats: false }).compile<SelectionEvidenceReview>(evidenceSchema);

export interface StackManifestReview {
  schemaVersion: 2;
  name: string;
  catalog: CatalogIdentity;
  targets: Target[];
  profile: ProjectProfile;
  skills: Array<{ id: string }>;
}

export interface PlanReview {
  schemaVersion: 2;
  kind: 'aas.stack-plan';
  digest: string;
  payload: {
    schemaVersion: 2;
    kind: 'aas.stack-plan.payload';
    versions: Versions;
    manifestDigest: string;
    catalog: CatalogIdentity;
    runtime: CatalogIdentity & { closureDigest: string };
    target: Target & { adapterVersion: string; identityDigest: string };
    installedState: {
      digest: string;
      entries: Array<{ skillId: string; treeDigest: string; catalogIntegrity: string }>;
    };
    desiredSkills: string[];
    profile: ProjectProfile;
    operations: PlanOperation[];
    overrides: PlanOverride[];
    stateCommit: { previousDigest: string; nextDigest: string; position: 'final' };
  };
}

interface CatalogIdentity {
  package: string;
  version: string;
  integrity: string;
}

export interface Target {
  host: 'codex' | 'claude';
  scope: 'project' | 'user';
}

interface ProjectProfile {
  goals: string[];
  projectType?: string;
  languages: string[];
  frameworks: string[];
  constraints: string[];
}

interface Versions {
  protocolVersion: string;
  coreVersion: string;
  catalogSchemaVersion: string;
}

interface PlanOperation {
  kind: 'install' | 'replaceManaged' | 'removeManaged';
  skillId: string;
  sourceTreeDigest: string | null;
  expectedTreeDigest: string | null;
  resultTreeDigest: string | null;
  backupRequired: boolean;
}

interface PlanOverride {
  kind: 'managedDrift';
  skillId: string;
  reasonCodes: string[];
}

export type ParsedWorkbenchArtifact =
  | { kind: 'stack'; value: StackManifestReview }
  | { kind: 'plan'; value: PlanReview }
  | { kind: 'evidence'; value: SelectionEvidenceReview };

type PairCheckId = 'manifestDigest' | 'catalog' | 'skills' | 'target' | 'profile' | 'evidenceManifest' | 'evidenceCatalog' | 'evidenceSkills';
interface WorkbenchPairReview {
  status: 'consistent' | 'inconsistent';
  checks: Array<{ id: PairCheckId; label: string; status: 'match' | 'mismatch' }>;
}
export interface WorkbenchPairPlan {
  payload: {
    manifestDigest: string;
    catalog: CatalogIdentity;
    desiredSkills: string[];
    target: Target;
    profile?: ProjectProfile;
  };
}

export class WorkbenchImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkbenchImportError';
  }
}

function fail(message: string): never {
  throw new WorkbenchImportError(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) fail(`${path} 必须是对象。`);
  return value;
}

function exactKeys(value: Record<string, unknown>, allowed: readonly string[], required: readonly string[], path: string): void {
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) fail(`${path} 含有被禁止的属性。`);
    if (!allowed.includes(key)) fail(`${path} 含有不受支持的属性"${key.slice(0, 80)}"。`);
  }
  for (const key of required) {
    if (!Object.prototype.hasOwnProperty.call(value, key)) fail(`${path}.${key} 为必填项。`);
  }
}

function text(value: unknown, path: string, maxLength = 256): string {
  if (typeof value !== 'string' || value.length === 0 || value.length > maxLength) {
    fail(`${path} 必须是不超过 ${maxLength} 个字符的非空字符串。`);
  }
  return value;
}

function nonEmptyText(value: unknown, path: string): string {
  if (typeof value !== 'string' || value.length === 0) fail(`${path} 必须是非空字符串。`);
  return value;
}

function literal<T extends string | number>(value: unknown, expected: T, path: string): T {
  if (value !== expected) fail(`${path} 必须等于 ${JSON.stringify(expected)}。`);
  return expected;
}

function bool(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') fail(`${path} 必须是布尔值。`);
  return value;
}

function digest(value: unknown, path: string): string {
  const parsed = text(value, path, 71);
  if (!DIGEST_PATTERN.test(parsed)) fail(`${path} 必须是 sha256 摘要。`);
  return parsed;
}

function id(value: unknown, path: string): string {
  const parsed = text(value, path, 256);
  if (!ID_PATTERN.test(parsed)) fail(`${path} 不是有效的 AAS 标识符。`);
  return parsed;
}

function stringArray(value: unknown, path: string, options: { min?: number; max: number; ids?: boolean; itemMaxLength?: number }): string[] {
  if (!Array.isArray(value) || value.length < (options.min ?? 0) || value.length > options.max) {
    fail(`${path} 必须包含 ${options.min ?? 0} 到 ${options.max} 个条目。`);
  }
  const parsed = value.map((entry, index) => options.ids
    ? id(entry, `${path}[${index}]`)
    : text(entry, `${path}[${index}]`, options.itemMaxLength ?? 256));
  if (new Set(parsed).size !== parsed.length) fail(`${path} 不得包含重复项。`);
  return parsed;
}

type CatalogValidationMode = 'stack' | 'plan' | 'runtime';

function parseCatalog(value: unknown, path: string, mode: CatalogValidationMode): CatalogIdentity & { closureDigest?: string } {
  const entry = record(value, path);
  const runtime = mode === 'runtime';
  const keys = runtime ? ['package', 'version', 'integrity', 'closureDigest'] : ['package', 'version', 'integrity'];
  exactKeys(entry, keys, keys, path);

  // Stack manifests publish npm-style identity constraints. Plan catalog and
  // runtime identities intentionally require only non-empty strings, so the
  // reviewer must not narrow their separate schemas.
  const packageName = mode === 'stack'
    ? text(entry.package, `${path}.package`, 214)
    : nonEmptyText(entry.package, `${path}.package`);
  const version = mode === 'stack'
    ? text(entry.version, `${path}.version`, 64)
    : nonEmptyText(entry.version, `${path}.version`);
  const integrity = runtime
    ? text(entry.integrity, `${path}.integrity`, 512)
    : digest(entry.integrity, `${path}.integrity`);
  if (mode === 'stack' && !PACKAGE_PATTERN.test(packageName)) fail(`${path}.package 不是有效的包名。`);
  if (mode === 'stack' && !VERSION_PATTERN.test(version)) fail(`${path}.version 不是有效的版本号。`);
  return runtime
    ? { package: packageName, version, integrity, closureDigest: digest(entry.closureDigest, `${path}.closureDigest`) }
    : { package: packageName, version, integrity };
}

function parseTarget(value: unknown, path: string, planned = false): Target & { adapterVersion?: string; identityDigest?: string } {
  const entry = record(value, path);
  const keys = planned ? ['host', 'scope', 'adapterVersion', 'identityDigest'] : ['host', 'scope'];
  exactKeys(entry, keys, keys, path);
  if (typeof entry.host !== 'string' || !HOSTS.has(entry.host)) fail(`${path}.host 必须是 codex 或 claude。`);
  if (typeof entry.scope !== 'string' || !SCOPES.has(entry.scope)) fail(`${path}.scope 必须是 project 或 user。`);
  const base = { host: entry.host as Target['host'], scope: entry.scope as Target['scope'] };
  return planned
    ? { ...base, adapterVersion: text(entry.adapterVersion, `${path}.adapterVersion`, 64), identityDigest: digest(entry.identityDigest, `${path}.identityDigest`) }
    : base;
}

function parseProfile(value: unknown, path: string): ProjectProfile {
  const entry = record(value, path);
  const allowed = ['goals', 'projectType', 'languages', 'frameworks', 'constraints'];
  const required = ['goals', 'languages', 'frameworks', 'constraints'];
  exactKeys(entry, allowed, required, path);
  return {
    goals: stringArray(entry.goals, `${path}.goals`, { min: 1, max: 32, itemMaxLength: 128 }),
    ...(entry.projectType === undefined ? {} : { projectType: text(entry.projectType, `${path}.projectType`, 256) }),
    languages: stringArray(entry.languages, `${path}.languages`, { max: 32, itemMaxLength: 128 }),
    frameworks: stringArray(entry.frameworks, `${path}.frameworks`, { max: 32, itemMaxLength: 128 }),
    constraints: stringArray(entry.constraints, `${path}.constraints`, { max: 32, itemMaxLength: 128 }),
  };
}

function parseVersions(value: unknown, path: string): Versions {
  const entry = record(value, path);
  const keys = ['protocolVersion', 'coreVersion', 'catalogSchemaVersion'];
  exactKeys(entry, keys, keys, path);
  return {
    protocolVersion: nonEmptyText(entry.protocolVersion, `${path}.protocolVersion`),
    coreVersion: nonEmptyText(entry.coreVersion, `${path}.coreVersion`),
    catalogSchemaVersion: nonEmptyText(entry.catalogSchemaVersion, `${path}.catalogSchemaVersion`),
  };
}

function checkDepth(root: unknown): void {
  const stack: Array<{ value: unknown; depth: number }> = [{ value: root, depth: 1 }];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) break;
    if (current.depth > WORKBENCH_MAX_JSON_DEPTH) fail(`JSON 嵌套超过 ${WORKBENCH_MAX_JSON_DEPTH} 层。`);
    if (Array.isArray(current.value)) {
      for (const child of current.value) stack.push({ value: child, depth: current.depth + 1 });
    } else if (isRecord(current.value)) {
      for (const [key, child] of Object.entries(current.value)) {
        if (FORBIDDEN_KEYS.has(key)) fail('JSON 含有被禁止的属性。');
        stack.push({ value: child, depth: current.depth + 1 });
      }
    }
  }
}

function parseStack(value: unknown): StackManifestReview {
  const root = record(value, 'stack');
  const keys = ['schemaVersion', 'name', 'catalog', 'targets', 'profile', 'skills'];
  exactKeys(root, keys, keys, 'stack');
  const name = text(root.name, 'stack.name', 128);
  if (!NAME_PATTERN.test(name)) fail('stack.name 含有不受支持的字符。');
  if (!Array.isArray(root.targets) || root.targets.length < 1 || root.targets.length > 8) fail('stack.targets 必须包含 1 到 8 个目标。');
  const targets = root.targets.map((target, index) => parseTarget(target, `stack.targets[${index}]`));
  const targetKeys = targets.map((target) => `${target.host}:${target.scope}`);
  if (new Set(targetKeys).size !== targetKeys.length) fail('stack.targets 不得包含重复项。');
  if (!Array.isArray(root.skills) || root.skills.length > 128) fail('stack.skills 最多包含 128 个条目。');
  const skills = root.skills.map((skill, index) => {
    const entry = record(skill, `stack.skills[${index}]`);
    exactKeys(entry, ['id'], ['id'], `stack.skills[${index}]`);
    return { id: id(entry.id, `stack.skills[${index}].id`) };
  });
  if (new Set(skills.map((skill) => skill.id)).size !== skills.length) fail('stack.skills 不得包含重复 ID。');
  return {
    schemaVersion: literal(root.schemaVersion, 2, 'stack.schemaVersion'),
    name,
    catalog: parseCatalog(root.catalog, 'stack.catalog', 'stack'),
    targets,
    profile: parseProfile(root.profile, 'stack.profile'),
    skills,
  };
}

function nullableDigest(value: unknown, path: string): string | null {
  return value === null ? null : digest(value, path);
}

function parseOperation(value: unknown, path: string): PlanOperation {
  const entry = record(value, path);
  const keys = ['kind', 'skillId', 'sourceTreeDigest', 'expectedTreeDigest', 'resultTreeDigest', 'backupRequired'];
  exactKeys(entry, keys, keys, path);
  if (typeof entry.kind !== 'string' || !OPERATION_KINDS.has(entry.kind)) fail(`${path}.kind 不受支持。`);
  return {
    kind: entry.kind as PlanOperation['kind'],
    skillId: id(entry.skillId, `${path}.skillId`),
    sourceTreeDigest: nullableDigest(entry.sourceTreeDigest, `${path}.sourceTreeDigest`),
    expectedTreeDigest: nullableDigest(entry.expectedTreeDigest, `${path}.expectedTreeDigest`),
    resultTreeDigest: nullableDigest(entry.resultTreeDigest, `${path}.resultTreeDigest`),
    backupRequired: bool(entry.backupRequired, `${path}.backupRequired`),
  };
}

function parseOverride(value: unknown, path: string): PlanOverride {
  const entry = record(value, path);
  const keys = ['kind', 'skillId', 'reasonCodes'];
  exactKeys(entry, keys, keys, path);
  if (entry.kind !== 'managedDrift') fail(`${path}.kind must equal "managedDrift".`);
  return {
    kind: 'managedDrift',
    skillId: id(entry.skillId, `${path}.skillId`),
    reasonCodes: stringArray(entry.reasonCodes, `${path}.reasonCodes`, { min: 1, max: 128 }),
  };
}

function parsePlan(value: unknown): PlanReview {
  const root = record(value, 'plan');
  exactKeys(root, ['schemaVersion', 'kind', 'digest', 'payload'], ['schemaVersion', 'kind', 'digest', 'payload'], 'plan');
  const payload = record(root.payload, 'plan.payload');
  const payloadKeys = ['schemaVersion', 'kind', 'versions', 'manifestDigest', 'catalog', 'runtime', 'target', 'installedState', 'desiredSkills', 'profile', 'operations', 'overrides', 'stateCommit'];
  exactKeys(payload, payloadKeys, payloadKeys, 'plan.payload');

  const installedState = record(payload.installedState, 'plan.payload.installedState');
  exactKeys(installedState, ['digest', 'entries'], ['digest', 'entries'], 'plan.payload.installedState');
  if (!Array.isArray(installedState.entries) || installedState.entries.length > 128) fail('plan.payload.installedState.entries 最多包含 128 个条目。');
  const installedEntries = installedState.entries.map((installed, index) => {
    const entry = record(installed, `plan.payload.installedState.entries[${index}]`);
    const keys = ['skillId', 'treeDigest', 'catalogIntegrity'];
    exactKeys(entry, keys, keys, `plan.payload.installedState.entries[${index}]`);
    return {
      skillId: id(entry.skillId, `plan.payload.installedState.entries[${index}].skillId`),
      treeDigest: digest(entry.treeDigest, `plan.payload.installedState.entries[${index}].treeDigest`),
      catalogIntegrity: digest(entry.catalogIntegrity, `plan.payload.installedState.entries[${index}].catalogIntegrity`),
    };
  });

  if (!Array.isArray(payload.operations) || payload.operations.length > 256) fail('plan.payload.operations 最多包含 256 个操作。');
  if (!Array.isArray(payload.overrides) || payload.overrides.length > 128) fail('plan.payload.overrides 最多包含 128 个覆盖项。');
  const stateCommit = record(payload.stateCommit, 'plan.payload.stateCommit');
  exactKeys(stateCommit, ['previousDigest', 'nextDigest', 'position'], ['previousDigest', 'nextDigest', 'position'], 'plan.payload.stateCommit');

  return {
    schemaVersion: literal(root.schemaVersion, 2, 'plan.schemaVersion'),
    kind: literal(root.kind, 'aas.stack-plan', 'plan.kind'),
    digest: digest(root.digest, 'plan.digest'),
    payload: {
      schemaVersion: literal(payload.schemaVersion, 2, 'plan.payload.schemaVersion'),
      kind: literal(payload.kind, 'aas.stack-plan.payload', 'plan.payload.kind'),
      versions: parseVersions(payload.versions, 'plan.payload.versions'),
      manifestDigest: digest(payload.manifestDigest, 'plan.payload.manifestDigest'),
      catalog: parseCatalog(payload.catalog, 'plan.payload.catalog', 'plan'),
      runtime: parseCatalog(payload.runtime, 'plan.payload.runtime', 'runtime') as CatalogIdentity & { closureDigest: string },
      target: parseTarget(payload.target, 'plan.payload.target', true) as Target & { adapterVersion: string; identityDigest: string },
      installedState: {
        digest: digest(installedState.digest, 'plan.payload.installedState.digest'),
        entries: installedEntries,
      },
      desiredSkills: stringArray(payload.desiredSkills, 'plan.payload.desiredSkills', { max: 128, ids: true }),
      profile: parseProfile(payload.profile, 'plan.payload.profile'),
      operations: payload.operations.map((operation, index) => parseOperation(operation, `plan.payload.operations[${index}]`)),
      overrides: payload.overrides.map((override, index) => parseOverride(override, `plan.payload.overrides[${index}]`)),
      stateCommit: {
        previousDigest: digest(stateCommit.previousDigest, 'plan.payload.stateCommit.previousDigest'),
        nextDigest: digest(stateCommit.nextDigest, 'plan.payload.stateCommit.nextDigest'),
        position: literal(stateCommit.position, 'final', 'plan.payload.stateCommit.position'),
      },
    },
  };
}

function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

// JSON.parse validates syntax but discards duplicate keys. Inspect tokens from
// valid JSON before projecting fields so a review never hides overwritten data.
function rejectDuplicateJsonProperties(input: string): void {
  const scopes: Array<{ keys: Set<string>; expectingKey: boolean } | null> = [];
  const tokens = input.matchAll(/"(?:[^"\\]|\\.)*"|[{}[\],:]/g);
  for (const [token] of tokens) {
    const current = scopes[scopes.length - 1];
    if (token === '{') scopes.push({ keys: new Set(), expectingKey: true });
    else if (token === '[') scopes.push(null);
    else if (token === '}' || token === ']') scopes.pop();
    else if (token === ',' && current) current.expectingKey = true;
    else if (token === ':' && current) current.expectingKey = false;
    else if (token.startsWith('"') && current?.expectingKey) {
      const key = JSON.parse(token) as string;
      if (current.keys.has(key)) fail('产物中含有重复的 JSON 属性。');
      current.keys.add(key);
    }
  }
}

export function parseWorkbenchArtifact(input: string, expectedKind: WorkbenchArtifactKind): ParsedWorkbenchArtifact {
  const byteLength = utf8ByteLength(input);
  if (byteLength === 0) fail('请先粘贴或选择一个 JSON 产物。');
  if (byteLength > WORKBENCH_MAX_IMPORT_BYTES) fail(`Artifact exceeds the ${WORKBENCH_MAX_IMPORT_BYTES} byte limit.`);

  let parsed: unknown;
  try {
    parsed = JSON.parse(input) as unknown;
  } catch {
    fail('产物不是有效的 JSON。');
  }
  rejectDuplicateJsonProperties(input);
  checkDepth(parsed);
  if (expectedKind === 'evidence') {
    if (!validateEvidenceShape(parsed)) fail('证据不符合受支持的选择证据 schema。');
    return { kind: 'evidence', value: parsed };
  }
  return expectedKind === 'stack'
    ? { kind: 'stack', value: parseStack(parsed) }
    : { kind: 'plan', value: parsePlan(parsed) };
}

export async function readWorkbenchFile(file: File): Promise<string> {
  if (file.size > WORKBENCH_MAX_IMPORT_BYTES) fail(`Artifact exceeds the ${WORKBENCH_MAX_IMPORT_BYTES} byte limit.`);
  const bytes = await file.arrayBuffer();
  if (bytes.byteLength > WORKBENCH_MAX_IMPORT_BYTES) fail(`Artifact exceeds the ${WORKBENCH_MAX_IMPORT_BYTES} byte limit.`);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    fail('产物必须使用有效的 UTF-8 编码。');
  }
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort((left, right) => left < right ? -1 : (left > right ? 1 : 0))
        .map((key) => [key, canonicalize(value[key])]),
    );
  }
  return value;
}

export function canonicalWorkbenchJson(value: unknown): string {
  return JSON.stringify(canonicalize(value));
}

export async function verifySelectionEvidence(evidence: SelectionEvidenceReview): Promise<void> {
  const payload = evidence.payload;
  if (await sha256WorkbenchDigest(payload) !== evidence.digest) fail('证据摘要与其规范化载荷不匹配。');
  const files = payload.project.files;
  const fileMap = new Map<string, string>();
  for (const file of files) {
    if (file.path !== file.path.normalize('NFC') || /^[A-Za-z]:/.test(file.path)
      || /[\\%]/.test(file.path)
      || [...file.path].some((character) => character.charCodeAt(0) <= 0x1f || character.charCodeAt(0) === 0x7f)
      || file.path.split('/').some((part) => !part || part === '.' || part === '..')) fail('证据含有不安全的仓库相对路径。');
    if (fileMap.has(file.path) || !Number.isSafeInteger(file.size)) fail('证据的项目文件含有重复路径或不安全的大小值。');
    fileMap.set(file.path, file.sha256);
  }
  const sortedFiles = [...files].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  const descriptor = { schemaVersion: 1, ...(payload.project.commit ? { commit: payload.project.commit } : {}), files: sortedFiles };
  if (canonicalWorkbenchJson(files) !== canonicalWorkbenchJson(sortedFiles)
    || await sha256WorkbenchDigest(descriptor) !== payload.project.fingerprint) fail('证据的项目指纹与其文件清单不匹配。');
  const dimensionIds = new Set(payload.dimensions.map((dimension) => dimension.id));
  const canonicalDimensions = evidenceSchema.$defs.dimension.properties.id.enum;
  if (dimensionIds.size !== 10 || payload.dimensions.some((dimension, index) => dimension.id !== canonicalDimensions[index])) fail('Evidence must declare each of the ten dimensions in canonical order.');
  const capabilities = new Map(payload.capabilities.map((capability) => [capability.id, capability]));
  if (capabilities.size !== payload.capabilities.length) fail('Evidence capability IDs must be unique.');
  const declared = new Set<string>();
  const mappedSkills = new Set<string>();
  for (const dimension of payload.dimensions) {
    if ((dimension.status === 'not-applicable') !== (dimension.capabilityIds.length === 0)) fail('Evidence dimension status disagrees with its capability list.');
    for (const capabilityId of dimension.capabilityIds) {
      if (capabilities.get(capabilityId)?.dimensionId !== dimension.id || declared.has(capabilityId)) fail('Evidence dimension references do not match its capabilities.');
      declared.add(capabilityId);
    }
  }
  for (const capability of capabilities.values()) {
    if (!declared.has(capability.id)) fail('Evidence contains an undeclared capability.');
    if (capability.status === 'covered') {
      if (!capability.selectedSkillIds.length || !capability.evidence.length) fail('A covered capability needs skill IDs and project evidence.');
      capability.selectedSkillIds.forEach((skillId) => mappedSkills.add(skillId));
    } else if (capability.selectedSkillIds.length) fail('未覆盖的能力不能认领已选技能。');
    if (capability.status === 'catalog-gap' && !capability.evidence.length) fail('目录缺口需要项目证据支撑。');
    for (const reference of capability.evidence) {
      if (fileMap.get(reference.path) !== reference.sha256) fail('某个能力引用了未知或不匹配的项目文件。');
    }
  }
  if (canonicalWorkbenchJson([...mappedSkills].sort()) !== canonicalWorkbenchJson([...payload.selectedSkillIds].sort())) fail('证据的技能映射与其所选 ID 不一致。');
  const calls = payload.processTrace.calls;
  if (calls.some((call, index) => index > 0 && call.sequence <= calls[index - 1].sequence)) fail('证据追踪的序列号必须递增。');
  const composed = calls.find((call) => call.tool === 'compose_stack' && call.output.ok === true
    && call.output.manifestDigest === payload.manifestDigest
    && canonicalWorkbenchJson(call.input.skillIds) === canonicalWorkbenchJson(payload.selectedSkillIds)
    && canonicalWorkbenchJson(call.output.selectedSkillIds) === canonicalWorkbenchJson(payload.selectedSkillIds));
  if (!composed || !calls.some((call) => call.sequence > composed.sequence && call.tool === 'inspect_stack'
    && call.output.ok === true && call.output.status === 'valid'
    && call.input.manifestDigest === payload.manifestDigest && call.output.manifestDigest === payload.manifestDigest
    && canonicalWorkbenchJson(call.output.selectedSkillIds) === canonicalWorkbenchJson(payload.selectedSkillIds))) fail('证据缺少一次匹配的组合调用及其后的成功检视。');
}

export function reviewWorkbenchEvidencePair(stack: StackManifestReview, evidence: SelectionEvidenceReview, manifestDigest: string): WorkbenchPairReview {
  const checks: WorkbenchPairReview['checks'] = [
    { id: 'evidenceManifest', label: 'Evidence manifest digest', status: evidence.payload.manifestDigest === manifestDigest ? 'match' : 'mismatch' },
    { id: 'evidenceCatalog', label: 'Evidence catalog identity', status: canonicalWorkbenchJson(stack.catalog) === canonicalWorkbenchJson(evidence.payload.catalog) ? 'match' : 'mismatch' },
    { id: 'evidenceSkills', label: 'Evidence selected skills', status: canonicalWorkbenchJson(stack.skills.map((skill) => skill.id)) === canonicalWorkbenchJson(evidence.payload.selectedSkillIds) ? 'match' : 'mismatch' },
  ];
  return { status: checks.every((check) => check.status === 'match') ? 'consistent' : 'inconsistent', checks };
}

function targetKey(target: Target): string {
  return `${target.host}:${target.scope}`;
}

function sortedIds(ids: string[]): string[] {
  return [...ids].sort((left, right) => left.localeCompare(right));
}

export function reviewWorkbenchPair(
  stack: StackManifestReview,
  plan: WorkbenchPairPlan,
  stackManifestDigest: string,
): WorkbenchPairReview {
  const checks: WorkbenchPairReview['checks'] = [
    {
      id: 'manifestDigest',
      label: 'Manifest digest',
      status: plan.payload.manifestDigest === stackManifestDigest ? 'match' : 'mismatch',
    },
    {
      id: 'catalog',
      label: 'Catalog identity',
      status: canonicalWorkbenchJson(stack.catalog) === canonicalWorkbenchJson(plan.payload.catalog) ? 'match' : 'mismatch',
    },
    {
      id: 'skills',
      label: 'Selected skills',
      status: canonicalWorkbenchJson(sortedIds(stack.skills.map((skill) => skill.id)))
        === canonicalWorkbenchJson(sortedIds(plan.payload.desiredSkills)) ? 'match' : 'mismatch',
    },
    {
      id: 'target',
      label: 'Plan target',
      status: stack.targets.some((target) => targetKey(target) === targetKey(plan.payload.target)) ? 'match' : 'mismatch',
    },
    {
      id: 'profile',
      label: 'Project profile',
      status: canonicalWorkbenchJson(stack.profile) === canonicalWorkbenchJson(plan.payload.profile) ? 'match' : 'mismatch',
    },
  ];
  return {
    status: checks.every((check) => check.status === 'match') ? 'consistent' : 'inconsistent',
    checks,
  };
}

export async function sha256WorkbenchDigest(value: unknown): Promise<string> {
  if (!globalThis.crypto?.subtle) fail('此浏览器无法校验产物摘要。');
  const bytes = new TextEncoder().encode(canonicalWorkbenchJson(value));
  const digestBytes = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));
  return `sha256-${Array.from(digestBytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

export async function verifyPlanDigest(plan: PlanReview): Promise<boolean> {
  if (!globalThis.crypto?.subtle) fail('此浏览器无法校验计划摘要。');
  const bytes = new TextEncoder().encode(canonicalWorkbenchJson(plan.payload));
  const digestBytes = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));
  const computed = `sha256-${Array.from(digestBytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  return computed === plan.digest;
}
