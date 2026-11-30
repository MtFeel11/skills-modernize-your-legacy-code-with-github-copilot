import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const appPath = fileURLToPath(new URL('../index.js', import.meta.url));

function runApp(input) {
  const result = spawnSync(process.execPath, [appPath], {
    encoding: 'utf8',
    input,
  });

  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test('ACC-001 displays the menu and prompts for a choice on launch', () => {
  const output = runApp('4\n');

  assert.match(output, /Account Management System/);
  assert.match(output, /1\. View Balance/);
  assert.match(output, /2\. Credit Account/);
  assert.match(output, /3\. Debit Account/);
  assert.match(output, /4\. Exit/);
  assert.match(output, /Enter your choice \(1-4\):/);
});

test('ACC-002 starts at 1000.00 and viewing the balance does not change it', () => {
  const output = runApp('1\n4\n');

  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-003 credits the account and reports the updated balance', () => {
  const output = runApp('2\n250.75\n1\n4\n');

  assert.match(output, /Enter credit amount:/);
  assert.match(output, /Amount credited\. New balance: 1250\.75/);
  assert.match(output, /Current balance: 1250\.75/);
});

test('ACC-004 allows a debit less than the available balance', () => {
  const output = runApp('3\n200.25\n1\n4\n');

  assert.match(output, /Enter debit amount:/);
  assert.match(output, /Amount debited\. New balance: 799\.75/);
  assert.match(output, /Current balance: 799\.75/);
});

test('ACC-005 allows a debit equal to the available balance', () => {
  const output = runApp('3\n1000.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 0\.00/);
  assert.match(output, /Current balance: 0\.00/);
});

test('ACC-006 rejects a debit greater than the available balance without changing it', () => {
  const output = runApp('3\n1000.01\n1\n4\n');

  assert.match(output, /Insufficient funds for this debit\./);
  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-007 retains transaction changes across operations in one run', () => {
  const output = runApp('2\n100.00\n3\n50.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 1100\.00/);
  assert.match(output, /Amount debited\. New balance: 1050\.00/);
  assert.match(output, /Current balance: 1050\.00/);
});

test('ACC-008 reports an invalid menu choice and displays the menu again', () => {
  const output = runApp('5\n4\n');
  const menuCount = output.match(/Account Management System/g)?.length ?? 0;

  assert.match(output, /Invalid choice, please select 1-4\./);
  assert.equal(menuCount, 2);
  assert.doesNotMatch(output, /Current balance:|Amount credited|Amount debited/);
});

test('ACC-009 exits and displays the goodbye message', () => {
  const output = runApp('4\n');
  const menuCount = output.match(/Account Management System/g)?.length ?? 0;

  assert.match(output, /Exiting the program\. Goodbye!/);
  assert.equal(menuCount, 1);
});

test('ACC-010 initializes a fresh balance when the application is restarted', () => {
  const firstRun = runApp('2\n100.00\n4\n');
  const restartedRun = runApp('1\n4\n');

  assert.match(firstRun, /Amount credited\. New balance: 1100\.00/);
  assert.match(restartedRun, /Current balance: 1000\.00/);
});

test('ACC-011 accepts zero-value credit and debit operations', () => {
  const output = runApp('2\n0.00\n3\n0.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 1000\.00/);
  assert.match(output, /Amount debited\. New balance: 1000\.00/);
  assert.match(output, /Current balance: 1000\.00/);
});

test('ACC-012 uses one shared account without student identification', () => {
  const output = runApp('2\n100.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 1100\.00/);
  assert.match(output, /Current balance: 1100\.00/);
  assert.doesNotMatch(output, /student|student id|select account/i);
});

test('ACC-013 rejects invalid amounts and credits that exceed the supported balance range', () => {
  const output = runApp('2\n-1.00\n2\n999000.00\n1\n4\n');

  assert.match(output, /Invalid amount/);
  assert.match(output, /The account balance cannot exceed 999999\.99\./);
  assert.match(output, /Current balance: 1000\.00/);
});
