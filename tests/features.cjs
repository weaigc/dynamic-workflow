#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const cli = path.join(root, 'scripts/dw.cjs');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dw-features-'));
const env = { ...process.env, DW_SESSIONS_DIR: path.join(temp, 'sessions') };
const checks = [];
const graph = 'START["Start"]:::start\nWORK["Work"]:::exec\nDONE["End"]:::end\nSTART --> WORK\nWORK --> DONE';
const artifact = path.join(temp, 'artifact.txt');
fs.writeFileSync(artifact, 'Actual test artifact\n');

function invoke(args, success = true) {
  const result = spawnSync(process.execPath, [cli, ...args, '--json'], { cwd: temp, env, encoding: 'utf8', timeout: 20000 });
  assert.ifError(result.error);
  assert.equal(result.status === 0, success, result.stderr || result.stdout);
  return JSON.parse((result.stdout || result.stderr).trim());
}
function file(name, sections, diagram = graph) {
  const dest = path.join(temp, name + '.md');
  fs.writeFileSync(dest, '# Feature tests\n\n## Task scope\nsubject: Isolated tests\nmode: implementation\n\n```mermaid\nflowchart TD\n' + diagram + '\n```\n\n' + sections);
  return dest;
}
function start(dest) { assert.equal(invoke(['doctor', dest]).valid, true); return invoke(['run', dest]); }
function advance(result, ...flags) { return invoke(['run', '--session', result.sessionId, ...flags]); }
function submitArgs(result, coverage, verdict = 'pass', attempt = result.output.attemptId) {
  return ['submit', '--session', result.sessionId, '--attempt', attempt, '--summary', 'Test work',
    '--verdict', verdict, '--evidence', 'Independently inspected', ...(verdict === 'pass' ? ['--artifact', artifact, '--verify', 'true'] : []),
    ...(coverage === undefined ? [] : ['--coverage', JSON.stringify(coverage)])];
}
function state(result) { return JSON.parse(fs.readFileSync(result.stateFile, 'utf8')); }
function unchanged(result, args) {
  const before = fs.readFileSync(result.stateFile, 'utf8');
  const rejected = invoke(args, false);
  assert.equal(fs.readFileSync(result.stateFile, 'utf8'), before);
  return rejected;
}

try {
  const bounded = file('bounded', '## Budget\nmax_total_visits: 2\nmax_node_visits: 10\n\n## WORK\nDo work.\n');
  let result = start(bounded);
  assert.deepEqual(state(result).vmState.visitCounts, { START: 1, WORK: 1 });
  assert.equal(result.plan.find(item => item.id === 'WORK').status, 'doing');
  invoke(submitArgs(result));
  result = advance(result);
  assert.equal(result.output.type, 'paused');
  assert.equal(result.output.nextAction, 'raise-budget');
  assert.equal(result.output.id, 'DONE');
  assert.equal(state(result).finished, false);
  assert.equal(state(result).execution.attempts[0].sealed, true);
  assert.equal(result.plan.find(item => item.id === 'DONE').status, 'paused');
  const sealedBefore = state(result).execution.attempts;
  for (const flags of [[], ['--choice', 'retry'], ['--budget', '{"max_total_visits":2,"max_node_visits":10}', '--reason', 'Still too low'],
    ['--budget', '{"max_total_visits":3,"max_node_visits":10}'],
    ['--budget', '{"max_total_visits":3,"max_node_visits":9}', '--reason', 'Must not reduce limits'],
    ['--budget', '{"max_total_visits":3,"max_node_visits":10,"extra":1}', '--reason', 'Unknown key']]) {
    unchanged(result, ['run', '--session', result.sessionId, ...flags]);
  }
  result = advance(result, '--budget', '{"max_total_visits":3,"max_node_visits":10}', '--reason', 'User increased budget');
  assert.equal(result.output.type, 'end');
  assert.equal(state(result).finished, true);
  assert.deepEqual(state(result).execution.attempts, sealedBefore);
  assert.ok(result.plan.every(item => item.status === 'done'));
  assert.equal(state(result).plan, undefined);
  checks.push('exact visit budget persists a pause; explicit increase resumes without resetting or replaying work');

  const initialPause = start(file('initial-budget', '## Budget\nmax_total_visits: 1\nmax_node_visits: 10\n\n## WORK\nWork.\n'));
  assert.equal(initialPause.output.type, 'paused');
  assert.equal(initialPause.output.confirmation.diagnosticPrompt, undefined);
  assert.equal(state(initialPause).execution.attempts.length, 0);
  const resumed = advance(initialPause, '--budget', '{"max_total_visits":3,"max_node_visits":10}', '--reason', 'Continue with higher limit');
  assert.equal(state(resumed).execution.attempts.length, 1);
  const stop = start(bounded); invoke(submitArgs(stop)); const budgetStop = advance(stop);
  assert.equal(advance(budgetStop, '--choice', 'stop').output.type, 'end');
  checks.push('budget pause before dispatch opens no attempt; budget pause can be explicitly stopped');

  const gateGraph = 'START["Start"]:::start\nWORK["Work"]:::exec\nCHECK{"Accept?"}:::judge\nFIX["Fix"]:::exec\nDONE["End"]:::end\nSTART --> WORK\nWORK --> CHECK\nCHECK -- again --> FIX\nCHECK -- done --> DONE\nFIX --> CHECK';
  const gateSections = '## WORK\nWork.\n\n## CHECK\n<!-- premise: The existing evidence covers the user path -->\nReview.\n\n### again\nUnmet criteria.\n\n### done\nMeets requirements.\n\n## FIX\nRepair.\n';
  const gateFile = file('gate', gateSections, gateGraph);
  result = start(gateFile); invoke(submitArgs(result)); result = advance(result);
  const visitsBeforePolling = state(result).vmState.visitCounts;
  const firstPlan = result.plan;
  for (let i = 0; i < 3; i++) result = advance(result);
  assert.deepEqual(state(result).vmState.visitCounts, visitsBeforePolling);
  assert.deepEqual(result.plan, firstPlan);
  result = advance(result, '--choice', 'again', '--reason', 'Evidence missing');
  assert.equal(result.output.id, 'FIX');
  invoke(submitArgs(result)); result = advance(result);
  const attemptsBeforePause = state(result).execution.attempts.length;
  result = advance(result, '--choice', 'again', '--reason', 'Still missing');
  assert.deepEqual(result.output.choices, ['retry', 'stop']);
  assert.equal(state(result).execution.pause.kind, 'gate');
  assert.equal(result.output.confirmation.premise, 'The existing evidence covers the user path');
  assert.match(result.output.confirmation.diagnosticPrompt, /disprove/);
  assert.equal(state(result).vmState.currentNodeId, 'CHECK');
  assert.equal(state(result).vmState.gateRetryCounts.CHECK, 2);
  assert.equal(state(result).execution.attempts.length, attemptsBeforePause);
  assert.equal(state(result).execution.decisions.at(-1).routed, false);
  unchanged(result, ['run', '--session', result.sessionId]);
  unchanged(result, ['run', '--session', result.sessionId, '--budget', '{"max_total_visits":600,"max_node_visits":50}', '--reason', 'Cannot bypass failure pause']);
  result = advance(result, '--choice', 'retry', '--reason', 'Actual user instruction to repair');
  assert.equal(result.output.id, 'FIX');
  assert.equal(state(result).execution.attempts.length, attemptsBeforePause + 1);
  invoke(submitArgs(result)); result = advance(result);
  result = advance(result, '--choice', 'done', '--reason', 'Repair verified');
  const decisionReport = invoke(['view', result.sessionId, '--out', path.join(temp, 'decisions.html')]);
  const decisionHtml = fs.readFileSync(decisionReport.reportPath, 'utf8');
  assert.ok(decisionHtml.includes('<th>Reason</th>') && decisionHtml.includes('<td>Repair verified</td>'));
  assert.equal(state(result).vmState.gateRetryCounts.CHECK, 0);
  checks.push('judge retry edges detected without label conventions; second retry persists pause before dispatch');
  checks.push('polling a gate changes no visit counts; budget changes cannot clear failure/gate pauses');

  result = start(file('node-budget', '## Budget\nmax_total_visits: 0\nmax_node_visits: 1\n\n' + gateSections, gateGraph));
  invoke(submitArgs(result)); result = advance(result); result = advance(result, '--choice', 'again');
  invoke(submitArgs(result)); result = advance(result);
  assert.equal(result.output.type, 'paused');
  assert.equal(result.output.budget.scope, 'node');
  assert.equal(result.output.id, 'CHECK');
  result = advance(result, '--budget', '{"max_total_visits":0,"max_node_visits":2}', '--reason', 'Authorize another visit');
  assert.equal(result.output.id, 'CHECK');
  assert.equal(state(result).vmState.gateRetryCounts.CHECK, 1);
  assert.equal(state(result).vmState.visitCounts.CHECK, 2);
  checks.push('per-node budget and disabled total limit work; increasing budget preserves judge retry count');

  const structured = file('coverage', '## WORK\nProduce evidence.\n\n### Notes\nKeep this prose in the dispatched prompt.\n\n### Acceptance\n- [visible] Behavior observed\n- Integration path exercised\n\n### Checks\n- [exists] Artifact exists :: verify: ' + JSON.stringify({ check: 'test', args: ['-f', artifact] }) + '\n');
  result = start(structured);
  assert.deepEqual(result.output.acceptanceItems.map(item => item.id), ['visible', 'a2']);
  assert.match(result.output.prompt, /Keep this prose/);
  assert.match(result.output.prompt, /a2: Integration path/);
  const coverage = [{ id: 'visible', evidence: 'Observed behavior in fixture' }, { id: 'a2', evidence: 'Integration fixture exercised' }];
  for (const invalid of [undefined, [], [{ id: 'visible', evidence: '' }], [coverage[0]], [...coverage, coverage[0]], [...coverage, { id: 'bogus', evidence: 'Unknown' }], null, 'not an array']) {
    const rejected = unchanged(result, submitArgs(result, invalid));
    assert.match((rejected.errors || [rejected.error]).join(' '), /coverage|evidence/i);
  }
  const noExtraVerify = submitArgs(result, coverage); noExtraVerify.splice(noExtraVerify.indexOf('--verify'), 2);
  assert.equal(invoke(noExtraVerify).ok, true);
  // Simulate preexisting drafts lacking required coverage; advance must recheck too.
  const draft = state(result); delete draft.execution.attempts[0].acceptance.coverage;
  fs.writeFileSync(result.stateFile, JSON.stringify(draft));
  const rejectedAdvance = advance(result);
  assert.equal(rejectedAdvance.output.attemptId, result.output.attemptId);
  assert.match(rejectedAdvance.output.confirmation.validationErrors.join(' '), /coverage/);
  assert.equal(state(result).execution.attempts[0].sealed, undefined);
  invoke(submitArgs(result, coverage)); result = advance(result);
  assert.equal(result.output.type, 'end');
  assert.deepEqual(state(result).execution.attempts[0].acceptance.coverage, coverage);
  assert.ok(state(result).execution.attempts[0].verificationResults.some(item => item.command.label.startsWith('[exists]') && item.passed && item.executedBy === 'runtime'));
  checks.push('acceptance coverage validated on submit and advance; named declared checks are engine-executed and sealed');

  const marker = path.join(temp, 'required-marker'); fs.writeFileSync(marker, 'present');
  const recheck = file('recheck', '## WORK\nWork.\n\n### Checks\n- Marker exists :: verify: ' + JSON.stringify({ check: 'test', args: ['-f', marker] }) + '\n');
  result = start(recheck); invoke(submitArgs(result)); fs.unlinkSync(marker);
  const blocked = advance(result);
  assert.equal(blocked.output.id, 'WORK');
  assert.match(blocked.output.confirmation.validationErrors.join(' '), /Marker exists/);
  unchanged(result, submitArgs(result));
  fs.writeFileSync(marker, 'restored'); invoke(submitArgs(result)); assert.equal(advance(result).output.type, 'end');
  const failCheck = start(file('fail-check', '## WORK\nWork.\n\n### Acceptance\n- Requirement\n\n### Checks\n- Must fail :: verify: {"check":"false"}\n'));
  unchanged(failCheck, submitArgs(failCheck, [{ id: 'a1', evidence: 'Worker claims success' }]));
  assert.equal(invoke(submitArgs(failCheck, undefined, 'fail')).ok, true);
  assert.equal(advance(failCheck).output.type, 'exec');
  checks.push('declared check failure cannot be replaced by worker success; advance rechecks; fail submissions need no coverage/artifacts');

  const parallelGraph = 'START["Start"]:::start\nWORK["Parallel"]:::exec-parallel\nDONE["End"]:::end\nSTART --> WORK\nWORK --> DONE';
  result = start(file('parallel-coverage', '## WORK\n<!-- parallel: 2 -->\nWork independently.\n\n### Acceptance\n- Each slot supplies evidence\n', parallelGraph));
  const slotCoverage = [{ id: 'a1', evidence: 'This slot inspected' }];
  for (const { attemptId } of result.output.parallelSlots) {
    unchanged(result, submitArgs(result, undefined, 'pass', attemptId));
    invoke(submitArgs(result, slotCoverage, 'pass', attemptId));
  }
  assert.equal(advance(result).plan.find(item => item.id === 'WORK').status, 'done');
  checks.push('every parallel slot must supply acceptance coverage; plan derives parallel completion from sealed attempts');

  const reproSections = gateSections.replace('## WORK', '## WORK\n<!-- outputs: [reproPath] -->')
    .replace('## FIX', '## FIX\n<!-- reproductionInput: reproPath\ninputs: [reproPath] -->');
  assert.equal(invoke(['doctor', file('repro-valid', reproSections, gateGraph)]).valid, true);

  const invalidCases = [
    ['repair-no-input', '## WORK\n<!-- reproductionInput: reproPath -->\nFix.', /reproductionInput/],
    ['repair-before-reproduction', '## WORK\n<!-- reproductionInput: reproPath\ninputs: [reproPath] -->\nFix.', /reproPath/],
    ['steps', '## WORK\nWork.\n\n### Steps\n- Unsupported\n', /Steps.*unsupported/],
    ['shell-check', '## WORK\nWork.\n\n### Checks\n- Build :: run: npm run build\n', /shell run\/test syntax is unsupported/],
    ['inline-test', '## WORK\nWork.\n\n### Acceptance\n- Works :: test: npm test\n', /unsupported/],
    ['unknown-meta', '## WORK\n<!-- parllel: 2 -->\nWork.\n', /metadata/],
    ['duplicate-meta', '## WORK\n<!-- thinking: low\nthinking: high -->\nWork.\n', /metadata/],
    ['misplaced-parallel', '## WORK\n<!-- parallel: 2 -->\nWork.\n', /requires exec-parallel/],
    ['zero-parallel', '## WORK\n<!-- parallel: 0 -->\nWork.\n', /positive/],
    ['unknown-budget', '## Budget\nmax_visits: 2\n\n## WORK\nWork.\n', /Budget/],
    ['duplicate-budget', '## Budget\nmax_total_visits: 3\nmax_node_visits: 2\nmax_node_visits: 1\n\n## WORK\nWork.\n', /duplicate/],
    ['duplicate-acceptance', '## WORK\nWork.\n\n### Acceptance\n- [same] First\n- [same] Second\n', /distinct/],
    ['forbidden-command', '## WORK\nWork.\n\n### Checks\n- Escape :: verify: {"check":"node","args":[]}\n', /allowed/],
    ['unknown-option', '## WORK\nWork.\n\n### Checks\n- Escape :: verify: {"check":"true","shell":true}\n', /Invalid/],
    ['duplicate-section', '## WORK\nFirst\n\n## WORK\nSecond\n', /Duplicate heading/],
  ];
  for (const [name, sections, pattern] of invalidCases) {
    const dest = file(name, sections); const before = fs.readFileSync(dest, 'utf8');
    assert.match(invoke(['doctor', dest], false).errors.join(' '), pattern);
    invoke(['run', dest], false);
    assert.equal(fs.readFileSync(dest, 'utf8'), before);
  }
  const missingParallel = file('missing-parallel', '', parallelGraph);
  assert.match(invoke(['doctor', missingParallel], false).errors.join(' '), /prompt section/);
  const custom = file('custom', '## Custom notes\nThis does not execute.\n\n## WORK\nWork.\n');
  assert.match(invoke(['doctor', custom]).warnings.join(' '), /Custom notes/);
  checks.push('unsupported syntax, malformed metadata/checks, duplicate headings and missing parallel prompts are diagnosed without file mutation');

  const fenced = start(file('fenced', '## WORK\nUse this example:\n```markdown\n## Fake node\n### Steps\n- Ordinary code example\n```\n\n### Notes\nPreserve this section.\n'));
  assert.match(fenced.output.prompt, /Fake node/);
  assert.match(fenced.output.prompt, /Ordinary code example/);
  assert.match(fenced.output.prompt, /Preserve this section/);
  checks.push('headings in fenced examples do not become metadata; prose subsections stay in worker prompts');

  const branches = file('branches', '## CHOOSE\nChoose.\n\n## WORK\nWork.\n\n## OTHER\nOther work.\n',
    'START["Start"]:::start\nCHOOSE["Choose"]:::human\nWORK["Work"]:::exec\nOTHER["Other"]:::exec\nDONE["End"]:::end\nSTART --> CHOOSE\nCHOOSE -- work --> WORK\nCHOOSE -- other --> OTHER\nWORK --> DONE\nOTHER --> DONE');
  result = start(branches);
  assert.equal(result.plan.find(item => item.id === 'OTHER').status, 'todo');
  result = advance(result, '--choice', 'work');
  assert.equal(result.plan.find(item => item.id === 'OTHER').status, 'skipped');
  invoke(submitArgs(result));
  const draftReport = path.join(temp, 'draft-report.html'); invoke(['view', result.sessionId, '--out', draftReport]);
  assert.match(fs.readFileSync(draftReport, 'utf8'), /draft pass/);
  result = advance(result);
  assert.equal(result.plan.find(item => item.id === 'OTHER').status, 'skipped');
  assert.equal(state(result).plan, undefined);
  checks.push('derived plan distinguishes skipped branches and unsealed drafts from completed work');

  const artifactBefore = fs.readFileSync(artifact, 'utf8');
  const stateBefore = fs.readFileSync(result.stateFile, 'utf8');
  const artifactLink = path.join(temp, 'artifact-symlink'); fs.symlinkSync(artifact, artifactLink);
  const artifactHardLink = path.join(temp, 'artifact-hardlink'); fs.linkSync(artifact, artifactHardLink);
  const stateLink = path.join(temp, 'state-symlink'); fs.symlinkSync(result.stateFile, stateLink);
  const stateHardLink = path.join(temp, 'state-hardlink'); fs.linkSync(result.stateFile, stateHardLink);
  const sessionsAlias = path.join(temp, 'sessions-alias'); fs.symlinkSync(env.DW_SESSIONS_DIR, sessionsAlias, 'dir');
  const tempAlias = path.join(temp, 'temp-alias'); fs.symlinkSync(temp, tempAlias, 'dir');
  for (const dest of [artifact, artifactLink, artifactHardLink, result.stateFile, stateLink, stateHardLink,
    path.join(sessionsAlias, 'unrelated.json'), path.join(tempAlias, 'artifact.txt')]) {
    assert.match(invoke(['view', result.sessionId, '--out', dest], false).error, /destination/);
    assert.equal(fs.readFileSync(artifact, 'utf8'), artifactBefore);
    assert.equal(fs.readFileSync(result.stateFile, 'utf8'), stateBefore);
  }
  const workflowBefore = fs.readFileSync(branches, 'utf8');
  invoke(['view', branches, '--out', branches], false);
  assert.equal(fs.readFileSync(branches, 'utf8'), workflowBefore);
  const validReport = path.join(temp, 'valid-report.html');
  invoke(['view', result.sessionId, '--out', validReport]);
  const html = fs.readFileSync(validReport, 'utf8');
  assert.match(html, /Execution Plan/); assert.match(html, /skipped/);
  assert.equal(fs.readFileSync(result.stateFile, 'utf8'), stateBefore);
  assert.ok(!fs.readdirSync(temp).some(name => name.startsWith('.dw-report-')));
  checks.push('reports reject state/artifact/workflow overwrites, symlink/directory aliases and hardlinks; valid rendering preserves canonical state');

  console.log(JSON.stringify({ ok: true, node: process.version, checks }, null, 2));
} finally { fs.rmSync(temp, { recursive: true, force: true }); }
