import { createInterface } from 'node:readline';
import { stdin, stdout } from 'node:process';

const INITIAL_BALANCE_CENTS = 100_000;
const MAX_BALANCE_CENTS = 99_999_999;
const MAX_AMOUNT = '999999.99';

function formatAmount(cents) {
  const dollars = Math.floor(cents / 100);
  const remainder = String(cents % 100).padStart(2, '0');
  return `${dollars}.${remainder}`;
}

function parseAmount(input) {
  const trimmed = input.trim();
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }

  const [dollars, fraction = ''] = trimmed.split('.');
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) && cents <= MAX_BALANCE_CENTS
    ? cents
    : null;
}

async function main() {
  const readline = createInterface({ input: stdin, output: stdout });
  const lines = readline[Symbol.asyncIterator]();
  const ask = async (prompt) => {
    stdout.write(prompt);
    const { value, done } = await lines.next();
    return done ? null : value;
  };
  let balanceCents = INITIAL_BALANCE_CENTS;
  let running = true;

  try {
    while (running) {
      console.log('--------------------------------');
      console.log('Account Management System');
      console.log('1. View Balance');
      console.log('2. Credit Account');
      console.log('3. Debit Account');
      console.log('4. Exit');
      console.log('--------------------------------');

      const choiceInput = await ask('Enter your choice (1-4): ');
      if (choiceInput === null) {
        break;
      }
      const choice = choiceInput.trim();

      switch (choice) {
        case '1':
          console.log(`Current balance: ${formatAmount(balanceCents)}`);
          break;
        case '2':
        case '3': {
          const transaction = choice === '2' ? 'credit' : 'debit';
          const amountInput = await ask(`Enter ${transaction} amount: `);
          if (amountInput === null) {
            running = false;
            break;
          }
          const amountCents = parseAmount(amountInput);

          if (amountCents === null) {
            console.log(
              `Invalid amount. Enter a non-negative amount up to ${MAX_AMOUNT} with at most two decimal places.`,
            );
            break;
          }

          if (choice === '2') {
            if (balanceCents + amountCents > MAX_BALANCE_CENTS) {
              console.log(`The account balance cannot exceed ${MAX_AMOUNT}.`);
              break;
            }

            balanceCents += amountCents;
            console.log(`Amount credited. New balance: ${formatAmount(balanceCents)}`);
          } else if (balanceCents >= amountCents) {
            balanceCents -= amountCents;
            console.log(`Amount debited. New balance: ${formatAmount(balanceCents)}`);
          } else {
            console.log('Insufficient funds for this debit.');
          }
          break;
        }
        case '4':
          running = false;
          break;
        default:
          console.log('Invalid choice, please select 1-4.');
      }
    }

    console.log('Exiting the program. Goodbye!');
  } finally {
    readline.close();
  }
}

main();
