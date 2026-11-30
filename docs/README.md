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

## Sequence diagram

```mermaid
sequenceDiagram
    actor User
    participant Main as MainProgram
    participant Ops as Operations
    participant Data as DataProgram

    Note over Data: STORAGE-BALANCE starts at 1000.00

    loop Until the user chooses Exit
        Main->>User: Display menu
        User->>Main: Enter menu choice

        alt Choice 1: View balance
            Main->>Ops: TOTAL
            Ops->>Data: READ
            Data-->>Ops: Current balance
            Ops-->>User: Display current balance
            Ops-->>Main: Return
        else Choice 2: Credit account
            Main->>Ops: CREDIT
            Ops->>User: Prompt for credit amount
            User->>Ops: Enter amount
            Ops->>Data: READ
            Data-->>Ops: Current balance
            Ops->>Ops: Add amount to balance
            Ops->>Data: WRITE updated balance
            Data-->>Ops: Return
            Ops-->>User: Display credited amount and new balance
            Ops-->>Main: Return
        else Choice 3: Debit account
            Main->>Ops: DEBIT
            Ops->>User: Prompt for debit amount
            User->>Ops: Enter amount
            Ops->>Data: READ
            Data-->>Ops: Current balance
            alt Balance is at least the debit amount
                Ops->>Ops: Subtract amount from balance
                Ops->>Data: WRITE updated balance
                Data-->>Ops: Return
                Ops-->>User: Display debited amount and new balance
            else Insufficient funds
                Ops-->>User: Display insufficient-funds message
            end
            Ops-->>Main: Return
        else Choice 4: Exit
            Main->>Main: End menu loop
        else Invalid choice
            Main-->>User: Display invalid-choice message
        end
    end

    Main-->>User: Display goodbye message
```
