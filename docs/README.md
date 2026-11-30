# COBOL Account Management

This directory documents the COBOL programs under [`src/cobol/`](../src/cobol/). Together, they provide a menu-driven account balance viewer and credit/debit workflow. The current implementation stores one account balance; it does not identify students or maintain separate student accounts.

## COBOL files

- [`main.cob`](../src/cobol/main.cob) — Entry point and user menu. It accepts a choice to view the balance, credit the account, debit the account, or exit, then calls `Operations` with the selected operation.
- [`operations.cob`](../src/cobol/operations.cob) — Handles the `TOTAL`, `CREDIT`, and `DEBIT` operations. It reads the balance before displaying or changing it, prompts for transaction amounts, and writes successful changes back through `DataProgram`.
- [`data.cob`](../src/cobol/data.cob) — Holds the account balance and provides `READ` and `WRITE` operations for `Operations`. The balance starts at `1000.00` and is held in working storage while the program runs.

## Account business rules

- The account starts with a balance of **1000.00** each time the program starts.
- Viewing the balance displays the current stored balance without changing it.
- A credit adds the entered amount to the balance.
- A debit is allowed only when the current balance is at least the entered amount. Otherwise, the program displays an insufficient-funds message and leaves the stored balance unchanged.
- Successful credits and debits update the balance used by subsequent operations during that run. The balance is not saved between program runs.
- The code does not validate that an entered amount is positive, and it has no student identity, student-specific balance, or separate account records.
