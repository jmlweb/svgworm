// Runs on the maintainer's Mac what CI does not cover: hosted macOS runners are often not
// available, so ci.yml tests Linux and Windows only. Builds, runs the tests on the current Node,
// and compares the determinism fingerprint with the Linux one CI uploaded for the same commit
// (principle 2). Usage: pnpm check:macos
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

if (process.platform !== 'darwin') {
  throw new Error('check:macos only means something on macOS');
}

const run = (command, args) =>
  execFileSync(command, args, { stdio: 'inherit' });
const read = (command, args) =>
  execFileSync(command, args, { encoding: 'utf8' }).trim();

run('pnpm', ['build']);
run('pnpm', ['test']);

const dir = await mkdtemp(join(tmpdir(), 'svgworm-fingerprint-'));
const localFile = join(dir, 'macos.txt');
run('node', ['scripts/fingerprint-fixtures.mjs', localFile]);

const downloadLinuxFingerprint = () => {
  if (read('git', ['status', '--porcelain']) !== '') {
    return 'the working tree has uncommitted changes';
  }
  const commit = read('git', ['rev-parse', 'HEAD']);
  try {
    const runId = read('gh', [
      'run',
      'list',
      '--workflow',
      'ci.yml',
      '--commit',
      commit,
      '--limit',
      '1',
      '--json',
      'databaseId',
      '--jq',
      '.[].databaseId',
    ]);
    if (runId === '') return `CI has not run on ${commit}`;
    run('gh', [
      'run',
      'download',
      runId,
      '--name',
      'fingerprint-ubuntu-latest',
      '--dir',
      dir,
    ]);
    return undefined;
  } catch {
    return `the Linux fingerprint of ${commit} could not be downloaded with gh`;
  }
};

const skipReason = downloadLinuxFingerprint();
if (skipReason === undefined) {
  const [local, linux] = await Promise.all([
    readFile(localFile, 'utf8'),
    readFile(join(dir, 'fingerprint.txt'), 'utf8'),
  ]);
  if (local !== linux) {
    // CI of a PR builds the merge with main, so a branch behind main can differ for that reason.
    throw new Error(
      `The macOS and Linux fingerprints differ, see ${dir}. On a PR branch, update it with main first`,
    );
  }
  console.log('macOS check passed: tests, and the same fingerprint as Linux');
} else {
  console.error(
    `macOS check incomplete: tests passed, but the fingerprint was not compared with Linux: ${skipReason}`,
  );
  process.exitCode = 1;
}
