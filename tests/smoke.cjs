#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'dynamic-workflow-test-'));
const isolated = path.join(temp, 'skill with spaces');
fs.mkdirSync(isolated);
fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
const cli = path.join(isolated, 'dw.cjs');
fs.copyFileSync(path.join(root, 'scripts', 'dw.cjs'), cli);
const env = { ...process.env, DW_SESSIONS_DIR: path.join(temp, 'sessions'), NODE_PATH: '' };
const checked = [];

function invoke(args, expectSuccess = true, json = true) {
  const result = spawnSync(process.execPath, [cli, ...args, ...(json ? ['--json'] : [])], {
    cwd: temp, env, encoding: 'utf8', timeout: 20000,
  });
  assert.ifError(result.error);
  assert.equal(result.status === 0, expectSuccess, result.stderr || result.stdout);
  if (!json) return result.stdout.trim();
  return JSON.parse((result.stdout || result.stderr).trim());
}

function workflow(name, graph, sections) {
  const file = path.join(temp, name + '.md');
  fs.writeFileSync(file, '# Smoke test\n\n## Task scope\noriginalRequest: Test bundled engine\nsubject: Isolated files\nmode: implementation\n\n```mermaid\nflowchart TD\n' + graph + '\n```\n\n' + sections);
  assert.equal(invoke(['doctor', file]).valid, true);
  return file;
}

const artifact = path.join(temp, 'verified artifact.txt');
fs.writeFileSync(artifact, 'verified\n');
const verification = 'node:' + JSON.stringify(['-e', `require('node:fs').accessSync(${JSON.stringify(artifact)})`]);

function submit(session, attempt, verdict = 'pass', verify = verification) {
  return invoke(['submit', '--session', session, '--attempt', attempt,
    '--summary', 'Produced isolated test artifact', '--artifact', artifact,
    '--verify', verify, '--verdict', verdict, '--evidence', 'Artifact existence independently checked']);
}

function advance(session, ...args) {
  return invoke(['run', '--session', session, ...args]);
}

try {
  assert.equal(invoke(['--version'], true, false), '1.0.0');
  const description = 'Keep this request verbatim: summarize a local project.';
  assert.ok(invoke(['create', description]).prompt.includes(description));
  checked.push('standalone bundle inside an ES module project');

  const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
  const example = skill.match(/````markdown\n([\s\S]*?)\n````/);
  assert.ok(example, 'Copyable workflow example is present');
  const examplePath = path.join(temp, 'documented-example.md');
  fs.writeFileSync(examplePath, example[1]);
  assert.equal(invoke(['doctor', examplePath]).valid, true);
  checked.push('workflow example copied directly from SKILL.md');

  const linear = workflow('linear', 'START["Start"]:::start\nWORK["Work"]:::exec\nDONE["End"]:::end\nSTART --> WORK\nWORK --> DONE', '## WORK\nProduce a test artifact.\n');
  let result = invoke(['run', linear]);
  const session = result.sessionId;
  const attempt = result.output.attemptId;
  assert.equal(result.output.type, 'exec');
  const rejected = submit(session, attempt, 'pass', 'node:["-e","process.exit(7)"]');
  assert.equal(rejected.ok, false);
  const unsubmitted = JSON.parse(fs.readFileSync(result.stateFile, 'utf8'));
  assert.equal(unsubmitted.execution.attempts[0].handoff, undefined);
  assert.equal(submit(session, attempt).ok, true);
  result = advance(session);
  assert.equal(result.output.type, 'end');
  assert.equal(JSON.parse(fs.readFileSync(result.stateFile, 'utf8')).finished, true);
  invoke(['run', '--session', session, '--choice', 'retry'], false);
  checked.push('verification rejection, submit, sealed completion, no revival');

  const report = path.join(temp, 'report.html');
  assert.equal(invoke(['view', session, '--out', report]).ok, true);
  const html = fs.readFileSync(report, 'utf8');
  assert.ok(html.includes(':::nodeEnd'));
  assert.ok(!html.includes(':::end'));
  checked.push('HTML report generation and reserved class sanitization');

  const gate = workflow('gate', 'START["Start"]:::start\nWORK["Work"]:::exec\nCHECK{"Accept?"}:::judge\nFIX["Repair"]:::exec\nDONE["End"]:::end\nSTART --> WORK\nWORK --> CHECK\nCHECK -- pass --> DONE\nCHECK -- fail --> FIX\nFIX --> CHECK', '## WORK\nProduce a test artifact.\n\n## CHECK\nReview the artifact.\n\n### pass\nArtifact meets requirements.\n\n### fail\nArtifact needs repair.\n\n## FIX\nCorrect the identified defect.\n');
  result = invoke(['run', gate]);
  const gateSession = result.sessionId;
  submit(gateSession, result.output.attemptId);
  assert.equal(advance(gateSession).output.type, 'ask');
  result = advance(gateSession, '--choice', 'fail', '--reason', 'Test repair routing');
  assert.equal(result.output.id, 'FIX');
  submit(gateSession, result.output.attemptId);
  assert.equal(advance(gateSession).output.id, 'CHECK');
  assert.equal(advance(gateSession, '--choice', 'pass', '--reason', 'Repaired').output.type, 'end');
  checked.push('judge fail, repair, recheck, pass');

  const parallel = workflow('parallel', 'START["Start"]:::start\nWORK["Parallel"]:::exec-parallel\nDONE["End"]:::end\nSTART --> WORK\nWORK --> DONE', '## WORK\n<!-- parallel: 2 -->\nProduce a test artifact per slot.\n');
  result = invoke(['run', parallel]);
  const parallelSession = result.sessionId;
  const ids = result.output.parallelAttemptIds;
  assert.equal(ids.length, 2);
  submit(parallelSession, ids[0]);
  assert.equal(advance(parallelSession).output.type, 'exec-parallel');
  submit(parallelSession, ids[1]);
  assert.equal(advance(parallelSession).output.type, 'end');
  checked.push('parallel waits for all accepted slots');

  function pausedSession(file) {
    let current = invoke(['run', file]);
    const id = current.sessionId;
    for (let i = 0; i < 2; i++) {
      const attempts = current.output.parallelAttemptIds || [current.output.attemptId];
      for (const attemptId of attempts) submit(id, attemptId, 'fail');
      current = advance(id);
    }
    assert.deepEqual(current.output.choices, ['retry', 'stop']);
    return current;
  }

  result = pausedSession(linear);
  const pausedId = result.sessionId;
  const before = fs.readFileSync(result.stateFile, 'utf8');
  invoke(['run', '--session', pausedId], false);
  invoke(['run', '--session', pausedId, '--choice', 'unknown'], false);
  assert.equal(fs.readFileSync(result.stateFile, 'utf8'), before);
  result = advance(pausedId, '--choice', 'retry', '--reason', 'Explicit test user instruction');
  assert.equal(result.output.type, 'exec');
  assert.equal(JSON.parse(fs.readFileSync(result.stateFile, 'utf8')).vmState.failureCount, 0);
  submit(pausedId, result.output.attemptId);
  assert.equal(advance(pausedId).output.type, 'end');
  checked.push('two failures pause; explicit retry creates a fresh attempt');

  result = pausedSession(parallel);
  const stopped = advance(result.sessionId, '--choice', 'stop', '--reason', 'Explicit test user instruction');
  assert.equal(stopped.output.type, 'end');
  const stoppedState = JSON.parse(fs.readFileSync(stopped.stateFile, 'utf8'));
  assert.equal(stoppedState.finished, true);
  assert.equal(stoppedState.execution.decisions[0].branch, 'stop');
  assert.equal(stoppedState.execution.attempts.length, 4);
  checked.push('parallel failure pause and explicit stop preserve history');

  console.log(JSON.stringify({ ok: true, node: process.version, checks: checked }, null, 2));
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
