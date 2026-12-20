import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { SelectionFeedback } from '../components/SelectionFeedback';
import { InstallationHandoff } from '../components/InstallationHandoff';
import OutcomeExplorer from '../components/OutcomeExplorer';
import { Link } from 'react-router';
import { releaseFileUrl } from '../utils/catalogRelease';
import exampleStack from '../../../../docs/examples/workflows/mcp-contract/aas-stack.json';
import examplePlan from '../../../../docs/examples/workflows/mcp-contract/plan.json';
import exampleEvidence from '../../../../docs/examples/workflows/mcp-contract/aas-selection-evidence.json';
import {
  WORKBENCH_MAX_IMPORT_BYTES,
  WORKBENCH_MAX_JSON_DEPTH,
  WorkbenchImportError,
  parseWorkbenchArtifact,
  readWorkbenchFile,
  reviewWorkbenchPair,
  reviewWorkbenchEvidencePair,
  verifySelectionEvidence,
  type SelectionEvidenceReview,
  sha256WorkbenchDigest,
  verifyPlanDigest,
  type PlanReview,
  type StackManifestReview,
  type WorkbenchArtifactKind,
  type ParsedWorkbenchArtifact,
} from '../utils/workbenchReview';

type ArtifactOf<K extends WorkbenchArtifactKind> = Extract<ParsedWorkbenchArtifact, { kind: K }>;

type ImportState<T> =
  | { status: 'empty' }
  | { status: 'ready'; artifact: T; source: 'paste' | 'file' | 'example' | 'plugin' }
  | { status: 'error'; error: string };

const EMPTY_IMPORT_STATE = { status: 'empty' } as const;

const KIND_LABEL: Record<WorkbenchArtifactKind, string> = { stack: '技术栈', plan: '计划', evidence: '证据' };
const SOURCE_LABEL: Record<'paste' | 'file' | 'example' | 'plugin', string> = { paste: '粘贴', file: '文件', example: '示例', plugin: '插件' };

function matchesKind<K extends WorkbenchArtifactKind>(
  artifact: ParsedWorkbenchArtifact,
  kind: K,
): artifact is ArtifactOf<K> {
  return artifact.kind === kind;
}

function parseExpectedArtifact<K extends WorkbenchArtifactKind>(input: string, kind: K): ArtifactOf<K> {
  const artifact = parseWorkbenchArtifact(input, kind);
  if (!matchesKind(artifact, kind)) throw new WorkbenchImportError(`应为${KIND_LABEL[kind]}产物。`);
  return artifact;
}

function verifyArtifact(artifact: ParsedWorkbenchArtifact): Promise<void> | undefined {
  switch (artifact.kind) {
    case 'stack':
      return undefined;
    case 'plan':
      return verifyPlanDigest(artifact.value).then((matches) => {
        if (!matches) throw new WorkbenchImportError('计划摘要与其规范载荷不匹配。');
      });
    case 'evidence':
      return verifySelectionEvidence(artifact.value);
  }
}

function displayError(error: unknown): string {
  return error instanceof WorkbenchImportError ? error.message : '无法审阅该产物。';
}

function shortDigest(value: string): string {
  return `${value.slice(0, 18)}…${value.slice(-12)}`;
}

function DefinitionList({ entries }: { entries: Array<[string, React.ReactNode]> }): React.ReactElement {
  return (
    <dl className="workbench-review__facts">
      {entries.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ProfileReview({ profile }: { profile: StackManifestReview['profile'] }): React.ReactElement {
  return (
    <DefinitionList entries={[
      ['项目类型', profile.projectType ?? '未声明'],
      ['语言', profile.languages.length > 0 ? profile.languages.join(', ') : '未声明'],
      ['框架', profile.frameworks.length > 0 ? profile.frameworks.join(', ') : '未声明'],
      ['约束', profile.constraints.length > 0 ? profile.constraints.join(', ') : '未声明'],
    ]} />
  );
}

function StackReview({ stack }: { stack: StackManifestReview }): React.ReactElement {
  return (
    <article className="workbench-review" aria-labelledby="stack-review-title">
      <header className="workbench-review__heading">
        <div>
          <p>技术栈清单结构校验通过</p>
          <h2 id="stack-review-title">{stack.name}</h2>
        </div>
        <span>Schema v{stack.schemaVersion}</span>
      </header>

      <section aria-labelledby="stack-catalog-title">
        <h3 id="stack-catalog-title">锁定的目录</h3>
        <p className="workbench-review__note">仅展示声明的标识信息。此浏览器视图不会下载目录字节内容，也不会证明其完整性。</p>
        <DefinitionList entries={[
          ['包', <code>{stack.catalog.package}</code>],
          ['版本', <code>{stack.catalog.version}</code>],
          ['完整性', <code title={stack.catalog.integrity}>{shortDigest(stack.catalog.integrity)}</code>],
        ]} />
      </section>

      <div className="workbench-review__columns">
        <section aria-labelledby="stack-targets-title">
          <h3 id="stack-targets-title">目标</h3>
          <ul className="workbench-review__rows">
            {stack.targets.map((target) => <li key={`${target.host}:${target.scope}`}><strong>{target.host}</strong><span>{target.scope}</span></li>)}
          </ul>
        </section>
        <section aria-labelledby="stack-profile-title">
          <h3 id="stack-profile-title">智能体保存的项目画像</h3>
          <ProfileReview profile={stack.profile} />
        </section>
      </div>

      <div className="workbench-review__columns">
        <section aria-labelledby="stack-goals-title">
          <h3 id="stack-goals-title">项目目标</h3>
          <ul className="workbench-review__code-list">
            {stack.profile.goals.map((goal) => <li key={goal}><code>{goal}</code></li>)}
          </ul>
        </section>
        <section aria-labelledby="stack-skills-title">
          <h3 id="stack-skills-title">智能体选定的技能 <span>{stack.skills.length}</span></h3>
          {stack.skills.length === 0 ? <p className="workbench-review__empty">未选定任何技能。</p> : (
            <ol className="workbench-review__code-list">
              {stack.skills.map((skill) => <li key={skill.id}><code>{skill.id}</code></li>)}
            </ol>
          )}
        </section>
      </div>
    </article>
  );
}

function PlanReviewView({ plan }: { plan: PlanReview }): React.ReactElement {
  const { payload } = plan;
  return (
    <article className="workbench-review" aria-labelledby="plan-review-title">
      <header className="workbench-review__heading">
        <div>
          <p>计划结构校验通过 · 摘要已验证</p>
          <h2 id="plan-review-title">单目标变更审阅</h2>
        </div>
        <span>Schema v{plan.schemaVersion}</span>
      </header>

      <section aria-labelledby="plan-bindings-title">
        <h3 id="plan-bindings-title">已绑定的标识</h3>
        <DefinitionList entries={[
          ['计划摘要（已验证）', <code title={plan.digest}>{shortDigest(plan.digest)}</code>],
          ['清单摘要', <code title={payload.manifestDigest}>{shortDigest(payload.manifestDigest)}</code>],
          ['目录', <><code>{payload.catalog.package}@{payload.catalog.version}</code><br /><code title={payload.catalog.integrity}>{shortDigest(payload.catalog.integrity)}</code></>],
          ['运行时', <><code>{payload.runtime.package}@{payload.runtime.version}</code><br /><code title={payload.runtime.closureDigest}>{shortDigest(payload.runtime.closureDigest)}</code></>],
          ['安装状态', <code title={payload.installedState.digest}>{shortDigest(payload.installedState.digest)}</code>],
        ]} />
      </section>

      <div className="workbench-review__columns">
        <section aria-labelledby="plan-version-title">
          <h3 id="plan-version-title">生成方版本</h3>
          <DefinitionList entries={[
            ['协议', payload.versions.protocolVersion],
            ['Core', payload.versions.coreVersion],
            ['目录 Schema', payload.versions.catalogSchemaVersion],
          ]} />
        </section>
        <section aria-labelledby="plan-target-title">
          <h3 id="plan-target-title">目标</h3>
          <DefinitionList entries={[
            ['主机', payload.target.host],
            ['作用域', payload.target.scope],
            ['适配器', payload.target.adapterVersion],
            ['标识', <code title={payload.target.identityDigest}>{shortDigest(payload.target.identityDigest)}</code>],
          ]} />
        </section>
      </div>

      <section aria-labelledby="plan-profile-title">
        <h3 id="plan-profile-title">绑定的项目画像</h3>
        <ProfileReview profile={payload.profile} />
        <ul className="workbench-review__code-list">
          {payload.profile.goals.map((goal) => <li key={goal}><code>{goal}</code></li>)}
        </ul>
      </section>

      <section aria-labelledby="plan-operations-title">
        <div className="workbench-review__section-heading">
          <h3 id="plan-operations-title">操作</h3>
          <span>{payload.operations.length}</span>
        </div>
        {payload.operations.length === 0 ? <p className="workbench-review__empty">未计划任何文件系统操作。</p> : (
          <ol className="workbench-review__operation-list">
            {payload.operations.map((operation) => (
              <li key={`${operation.kind}:${operation.skillId}`}>
                <header><strong>{operation.kind}</strong><code>{operation.skillId}</code>{operation.backupRequired ? <span>需要备份</span> : null}</header>
                <DefinitionList entries={[
                  ['源', operation.sourceTreeDigest ? <code title={operation.sourceTreeDigest}>{shortDigest(operation.sourceTreeDigest)}</code> : '无'],
                  ['预期', operation.expectedTreeDigest ? <code title={operation.expectedTreeDigest}>{shortDigest(operation.expectedTreeDigest)}</code> : '无'],
                  ['结果', operation.resultTreeDigest ? <code title={operation.resultTreeDigest}>{shortDigest(operation.resultTreeDigest)}</code> : '无'],
                ]} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="plan-overrides-title" className={payload.overrides.length > 0 ? 'workbench-review__attention' : ''}>
        <div className="workbench-review__section-heading">
          <h3 id="plan-overrides-title">受管漂移覆盖</h3>
          <span>{payload.overrides.length} 条覆盖</span>
        </div>
        {payload.overrides.length === 0 ? <p className="workbench-review__empty">未记录任何覆盖。</p> : (
          <ul className="workbench-review__override-list">
            {payload.overrides.map((override) => (
              <li key={`${override.kind}:${override.skillId}`}>
                <header><strong>{override.kind}</strong><code>{override.skillId}</code></header>
                <p><span>原因代码</span> {override.reasonCodes.join(', ')}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="plan-commit-title">
        <h3 id="plan-commit-title">最终状态提交</h3>
        <DefinitionList entries={[
          ['上一个', <code title={payload.stateCommit.previousDigest}>{shortDigest(payload.stateCommit.previousDigest)}</code>],
          ['下一个', <code title={payload.stateCommit.nextDigest}>{shortDigest(payload.stateCommit.nextDigest)}</code>],
          ['提交位置', payload.stateCommit.position],
        ]} />
      </section>
    </article>
  );
}

interface PairInputs {
  stack: StackManifestReview;
  plan: PlanReview | null;
  evidence: SelectionEvidenceReview | null;
}

type PairReviewState =
  | { status: 'checking' }
  | { status: 'checked'; inputs: PairInputs; review: ReturnType<typeof reviewWorkbenchPair> }
  | { status: 'error'; inputs: PairInputs; error: string };

function PairReview({ stack, plan, evidence, allowInstallation }: PairInputs & { allowInstallation: boolean }): React.ReactElement {
  const [checked, setChecked] = useState<PairReviewState>({ status: 'checking' });
  useEffect(() => {
    let active = true;
    const inputs = { stack, plan, evidence };
    void sha256WorkbenchDigest(stack).then((manifestDigest) => {
      const checks = [
        ...(plan ? reviewWorkbenchPair(stack, plan, manifestDigest).checks : []),
        ...(evidence ? reviewWorkbenchEvidencePair(stack, evidence, manifestDigest).checks : []),
      ];
      if (active) {
        setChecked({
          status: 'checked',
          inputs,
          review: { status: checks.every((check) => check.status === 'match') ? 'consistent' : 'inconsistent', checks },
        });
      }
    }).catch((reason: unknown) => {
      if (active) setChecked({ status: 'error', inputs, error: displayError(reason) });
    });
    return () => { active = false; };
  }, [stack, plan, evidence]);
  if (checked.status === 'checking' || checked.inputs.stack !== stack || checked.inputs.plan !== plan || checked.inputs.evidence !== evidence) {
    return <section className="workbench-pair-review" aria-live="polite"><h2>产物一致性</h2><p>正在校验绑定……</p></section>;
  }
  if (checked.status === 'error') {
    return <section className="workbench-pair-review workbench-pair-review--error"><h2>产物一致性</h2><p role="alert">{checked.error}</p></section>;
  }
  const { review } = checked;
  const consistent = review.status === 'consistent';
  return (
    <section className={`workbench-pair-review ${consistent ? 'workbench-pair-review--consistent' : 'workbench-pair-review--inconsistent'}`} aria-labelledby="pair-review-title">
      <header>
        <div>
          <p>{consistent ? '所有绑定一致' : '绑定需要关注'}</p>
          <h2 id="pair-review-title">产物一致性</h2>
        </div>
        <span>{consistent ? '可以比对' : `${review.checks.filter((check) => check.status === 'mismatch').length} 处不一致`}</span>
      </header>
      {consistent && allowInstallation ? <InstallationHandoff key={JSON.stringify(stack)} ids={stack.skills.map((skill) => skill.id)} version={stack.catalog.version} packageName={stack.catalog.package} /> : null}
      <ul aria-label="产物一致性检查">
        {review.checks.map((check) => (
          <li key={check.id}>
            <span>{check.label}</span>
            <strong>{check.status === 'match' ? '一致' : '不一致'}</strong>
          </li>
        ))}
      </ul>
      <p className="workbench-pair-review__note">此比对仅使用已导入的产物，并保留在页面内存中。</p>
    </section>
  );
}

function EvidenceReview({ evidence }: { evidence: SelectionEvidenceReview }): React.ReactElement {
  const { payload } = evidence;
  return (
    <article className="workbench-review" aria-labelledby="evidence-review-title">
      <header className="workbench-review__heading"><div><p>Schema、摘要与引用已校验</p><h2 id="evidence-review-title">选择证据</h2></div></header>
      <p className="workbench-review__note">能力台账是智能体的声明。这些检查不会验证其作者身份、证明技能适用性或认证项目覆盖范围。完整追溯契约请使用 Core 的 inspect_selection_evidence。运行耗时不在证据摘要覆盖范围内。</p>
      <DefinitionList entries={[
        ['证据摘要', <code title={evidence.digest}>{shortDigest(evidence.digest)}</code>],
        ['项目指纹', <code title={payload.project.fingerprint}>{shortDigest(payload.project.fingerprint)}</code>],
        ['项目文件', payload.project.files.length],
        ['客户端', payload.client ? `${payload.client.name} ${payload.client.version}` : '未记录'],
        ['已记录的调用', payload.processTrace.calls.length],
      ]} />
      <h3>声明的能力</h3>
      <ul className="workbench-review__code-list">{payload.dimensions.map((dimension) => <li key={dimension.id}><strong>{dimension.id}</strong> · {dimension.status}<ul>{dimension.capabilityIds.map((id) => {
        const capability = payload.capabilities.find((item) => item.id === id)!;
        return <li key={id}><code>{id}</code> · {capability.status} · {capability.selectedSkillIds.join(', ') || '未选择技能'}</li>;
      })}</ul></li>)}</ul>
      <details><summary>查看已记录的搜索与选择调用</summary><ol className="workbench-review__code-list">{payload.processTrace.calls.map((call) => <li key={call.sequence}><strong>{call.sequence}. {call.tool}</strong> · {call.output.ok ? '成功' : '失败'}<pre>{JSON.stringify(call.input, null, 2)}</pre></li>)}</ol></details>
      <details><summary>查看项目文件引用</summary><ul className="workbench-review__code-list">{payload.project.files.map((file) => <li key={file.path}><code>{file.path}</code> · {file.size} 字节 · <code>{file.sha256}</code></li>)}</ul></details>
    </article>
  );
}

function ArtifactImporter<K extends WorkbenchArtifactKind>({
  kind,
  title,
  description,
  state,
  onState,
}: {
  kind: K;
  title: string;
  description: string;
  state: ImportState<ArtifactOf<K>>;
  onState: (state: ImportState<ArtifactOf<K>>) => void;
}): React.ReactElement {
  const textareaId = useId();
  const fileId = useId();
  const [draft, setDraft] = useState('');
  const importAttempt = useRef(0);
  useEffect(() => () => { importAttempt.current += 1; }, []);

  const validateText = async (input: string, source: 'paste' | 'file', attempt: number) => {
    try {
      const artifact = parseExpectedArtifact(input, kind);
      const verification = verifyArtifact(artifact);
      if (verification) await verification;
      if (attempt !== importAttempt.current) return;
      onState({ status: 'ready', artifact, source });
    } catch (error) {
      if (attempt !== importAttempt.current) return;
      onState({ status: 'error', error: displayError(error) });
    }
  };

  const importText = async (input: string, source: 'paste') => {
    const attempt = importAttempt.current + 1;
    importAttempt.current = attempt;
    await validateText(input, source, attempt);
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const attempt = importAttempt.current + 1;
    importAttempt.current = attempt;
    try {
      const input = await readWorkbenchFile(file);
      if (attempt !== importAttempt.current) return;
      setDraft(input);
      await validateText(input, 'file', attempt);
    } catch (error) {
      if (attempt !== importAttempt.current) return;
      onState({ status: 'error', error: displayError(error) });
    }
  };

  return (
    <section className="workbench-importer" aria-labelledby={`${textareaId}-title`}>
      <div>
        <p>{kind === 'stack' ? '1' : kind === 'plan' ? '2' : '3'}</p>
        <div>
          <h2 id={`${textareaId}-title`}>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <label htmlFor={textareaId}>粘贴 JSON</label>
      <textarea
        id={textareaId}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={kind === 'stack' ? '{ "schemaVersion": 2, "name": "…" }' : kind === 'plan' ? '{ "schemaVersion": 2, "kind": "aas.stack-plan", … }' : '{ "schemaVersion": 1, "kind": "aas.selection-evidence", … }'}
        rows={8}
        spellCheck={false}
        autoComplete="off"
        aria-invalid={state.status === 'error'}
        aria-describedby={state.status === 'error' ? `${textareaId}-error` : undefined}
      />
      <div className="workbench-importer__actions">
        <button type="button" onClick={() => void importText(draft, 'paste')}>审阅粘贴的{KIND_LABEL[kind]}</button>
        <label htmlFor={fileId}>选择{KIND_LABEL[kind]} JSON</label>
        <input
          id={fileId}
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = '';
            void importFile(file);
          }}
        />
        {(state.status !== 'empty' || draft) ? (
          <button type="button" className="workbench-importer__clear" onClick={() => { importAttempt.current += 1; setDraft(''); onState(EMPTY_IMPORT_STATE); }}>清空</button>
        ) : null}
      </div>
      <div aria-live="polite" className="workbench-importer__status">
        {state.status === 'error' ? <p id={`${textareaId}-error`} role="alert">{state.error}</p> : null}
        {state.status === 'ready' ? <p>已从{SOURCE_LABEL[state.source]}加载有效的{KIND_LABEL[kind]}，仅保存在本页面内存中。</p> : null}
      </div>
    </section>
  );
}

export interface WorkbenchHostArtifacts { manifest?: unknown; plan?: unknown; evidence?: unknown }

export function Workbench({ embedded = false, hostArtifacts }: { embedded?: boolean; hostArtifacts?: WorkbenchHostArtifacts } = {}): React.ReactElement {
  const [stack, setStack] = useState<ImportState<ArtifactOf<'stack'>>>(EMPTY_IMPORT_STATE);
  const [plan, setPlan] = useState<ImportState<ArtifactOf<'plan'>>>(EMPTY_IMPORT_STATE);
  const [evidence, setEvidence] = useState<ImportState<ArtifactOf<'evidence'>>>(EMPTY_IMPORT_STATE);
  const [exampleLoading, setExampleLoading] = useState(false);
  const [exampleError, setExampleError] = useState<string | null>(null);
  const exampleAttempt = useRef(0);
  useEffect(() => () => { exampleAttempt.current += 1; }, []);

  const [previousHostArtifacts, setPreviousHostArtifacts] = useState(hostArtifacts);
  if (hostArtifacts !== previousHostArtifacts) {
    setPreviousHostArtifacts(hostArtifacts);
    if (hostArtifacts) {
      setStack(EMPTY_IMPORT_STATE);
      setPlan(EMPTY_IMPORT_STATE);
      setEvidence(EMPTY_IMPORT_STATE);
    }
  }

  useEffect(() => {
    if (!hostArtifacts) return;
    let current = true;
    async function receive<K extends WorkbenchArtifactKind>(
      kind: K,
      input: unknown,
      onState: (state: ImportState<ArtifactOf<K>>) => void,
    ) {
      if (input === undefined) return;
      try {
        const artifact = parseExpectedArtifact(JSON.stringify(input), kind);
        const verification = verifyArtifact(artifact);
        if (verification) await verification;
        if (current) onState({ status: 'ready', artifact, source: 'plugin' });
      } catch (error) {
        if (current) onState({ status: 'error', error: displayError(error) });
      }
    }
    void receive('stack', hostArtifacts.manifest, setStack);
    void receive('plan', hostArtifacts.plan, setPlan);
    void receive('evidence', hostArtifacts.evidence, setEvidence);
    return () => { current = false; };
  }, [hostArtifacts]);

  const loadExample = async () => {
    const attempt = ++exampleAttempt.current;
    setExampleLoading(true); setExampleError(null);
    setStack(EMPTY_IMPORT_STATE); setPlan(EMPTY_IMPORT_STATE); setEvidence(EMPTY_IMPORT_STATE);
    try {
      const parsedStack = parseExpectedArtifact(JSON.stringify(exampleStack), 'stack');
      const parsedPlan = parseExpectedArtifact(JSON.stringify(examplePlan), 'plan');
      const parsedEvidence = parseExpectedArtifact(JSON.stringify(exampleEvidence), 'evidence');
      await Promise.all([verifyArtifact(parsedPlan), verifyArtifact(parsedEvidence)]);
      if (attempt !== exampleAttempt.current) return;
      setStack({ status: 'ready', artifact: parsedStack, source: 'example' });
      setPlan({ status: 'ready', artifact: parsedPlan, source: 'example' });
      setEvidence({ status: 'ready', artifact: parsedEvidence, source: 'example' });
    } catch (error) {
      if (attempt === exampleAttempt.current) setExampleError(displayError(error));
    } finally {
      if (attempt === exampleAttempt.current) setExampleLoading(false);
    }
  };

  usePageMeta(useMemo(() => ({
    title: 'AAS Core 技术栈审阅 | Agentic Awesome Skills',
    description: '在浏览器本地审阅 AAS Core 技术栈、不可变预览计划与选择证据。导入内容仅保存在内存中。',
    canonicalPath: '/workbench',
  }), []));

  const stackValue = stack.status === 'ready' ? stack.artifact.value : null;
  const planValue = plan.status === 'ready' ? plan.artifact.value : null;
  const evidenceValue = evidence.status === 'ready' ? evidence.artifact.value : null;
  const allowInstallation = !embedded && plan.status !== 'error' && evidence.status !== 'error';

  return (
    <div className="workbench-page">
      <header className="workbench-header">
        <div>
          <div>
            <h1>审阅你的智能体选定的内容。</h1>
            <p>审阅你的智能体保存的确切技能、项目画像与拟议变更。导入 <code>aas-stack.json</code>、不可变的 CLI 计划，以及可选的选择证据{embedded ? '。插件宿主也可以提供当前技术栈。' : '，或浏览下方已记录的示例。'}</p>
          </div>
          <dl>
            <div><dt>已导入产物</dt><dd>仅存于内存</dd></div>
            <div><dt>目标变更</dt><dd>无</dd></div>
            <div><dt>产物审阅</dt><dd>无网络请求</dd></div>
          </dl>
        </div>
      </header>

      {!embedded ? <OutcomeExplorer /> : null}

      {!embedded ? <>
      <section className="workbench-boundary" aria-labelledby="workbench-start-title">
        <h2 id="workbench-start-title">需要一份待审阅的技术栈？</h2>
        <ol>
          <li><Link to="/core">在目录中比较技能</Link>，并复制一份附带你的目标（goal）与目标（target）的智能体简报。</li>
          <li>把简报交给已配置 AAS MCP 的编码智能体。让它检查你的项目并选定确切的 ID；在保存 <code>aas-stack.json</code> 之前审阅它的选择。</li>
          <li>使用 CLI 校验清单并生成预览计划，然后在下方导入这两个文件与可选的 <code>aas-selection-evidence.json</code>。</li>
        </ol>
        <a href={`${import.meta.env.BASE_URL}docs/aas-core/`}>配置与预览命令</a>
      </section>

      <section className="workbench-boundary workbench-example" aria-labelledby="workbench-example-title">
        <h2 id="workbench-example-title">浏览一份已记录的审阅</h2>
        <p>一次七技能的 MCP 契约审阅，通过 Codex 编写，并使用已发布的 AAS 16.7.0 CLI 生成计划。加载它会替换页面内存中的当前审阅。</p>
        <div><button type="button" disabled={exampleLoading} onClick={() => void loadExample()}>{exampleLoading ? '正在检查示例……' : '加载已记录示例'}</button><a href={releaseFileUrl('docs/examples/workflows/mcp-contract/README.md')}>输入、命令与限制</a></div>
        {exampleError ? <p role="alert">{exampleError}</p> : null}
      </section>

      </> : null}

      <section className="workbench-boundary" aria-labelledby="workbench-boundary-title">
        <h2 id="workbench-boundary-title">审阅界面，而非安装器</h2>
        <p>此页面无法安装、应用、共享或持久化导入的产物。文件仅在你选择后才会被读取。摘要用于检查产物一致性，而非作者身份或技能适用性；目录字节内容不会被下载。</p>
        <p>限制：每个产物 {WORKBENCH_MAX_IMPORT_BYTES.toLocaleString('en-US')} 个 UTF-8 字节 · JSON 最多 {WORKBENCH_MAX_JSON_DEPTH} 层。</p>
      </section>

      {exampleLoading ? <p role="status">正在检查示例产物……</p> : <div className="workbench-import-grid">
        <ArtifactImporter
          kind="stack"
          title="导入期望状态"
          description="粘贴或显式选择包含智能体确切技能选择的技术栈清单。"
          state={stack}
          onState={setStack}
        />
        <ArtifactImporter
          kind="plan"
          title="导入不可变计划"
          description="粘贴或显式选择校验后生成的单目标计划。"
          state={plan}
          onState={setPlan}
        />
        <ArtifactImporter kind="evidence" title="导入选择证据" description="可选：查看 aas-selection-evidence.json 中智能体声明的能力台账与已记录的 MCP 调用。" state={evidence} onState={setEvidence} />
      </div>}

      <section className="workbench-review-area" aria-label="已导入产物审阅">
        {stackValue && (planValue || evidenceValue) ? <PairReview allowInstallation={allowInstallation} stack={stackValue} plan={planValue} evidence={evidenceValue} /> : null}
        {allowInstallation && stackValue && !planValue && !evidenceValue ? <InstallationHandoff key={JSON.stringify(stackValue)} ids={stackValue.skills.map((skill) => skill.id)} version={stackValue.catalog.version} packageName={stackValue.catalog.package} /> : null}
        {stackValue ? <StackReview stack={stackValue} /> : null}
        {planValue ? <PlanReviewView plan={planValue} /> : null}
        {evidenceValue ? <EvidenceReview evidence={evidenceValue} /> : null}
        {!stackValue && !planValue && !evidenceValue ? (
          <div className="workbench-review-empty">
            <p>未加载任何产物</p>
            <h2>你的审阅结果将显示在这里。</h2>
            <p>只有在你粘贴 JSON 或使用上方文件选择器后，才会读取本地文件。插件宿主也可能提供当前的工具结果。</p>
          </div>
        ) : null}
      </section>
      {!embedded ? <SelectionFeedback /> : null}
    </div>
  );
}

export default Workbench;
