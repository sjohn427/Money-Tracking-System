# Money Tracking System

A single-user browser app for recording income and expenses in US dollars. It shows transaction history, total income, total expenses, and the remaining balance.

## Run the project

1. Extract the ZIP and open the Money_Tracking_System folder.
2. Double-click index.html to open it in Chrome, Edge, Firefox, or Safari. Keep index.html, styles.css, and tracker.js together.
3. The app runs locally with no install, account, or internet connection needed.

If your browser blocks storage for local files and you have Python 3, open a terminal in the project folder and run `python3 -m http.server 8000 --bind 127.0.0.1` (use `py` instead of `python3` on Windows). Open http://localhost:8000. Press Ctrl+C in the terminal to stop the server.

## Use the tracker

1. Choose **Income** or **Expense**. Enter a positive amount with up to two decimal places, a date, and a description.
2. For an expense, pick a category. Click **Add transaction**.
3. Review the transactions and the totals at the top. Remaining balance equals total income minus total expenses.
4. To remove an incorrect entry, click **Delete** on its row and confirm.

Try adding **100.00** in income and **24.50** in expenses. The remaining balance should show **$75.50**. Delete the expense and the remaining balance should return to **$100.00**.

The app saves entries to this browser profile. Reopen the project from the same location in the same browser to see your entries. If you use the Python server, keep using the same localhost address and port. Clearing browser data removes saved entries. The submission opens with an empty transaction list.

## Project files

- `index.html` — tracker interface
- `styles.css` — tracker layout and styling
- `tracker.js` — transaction models, validation, totals, and local storage
- `design/` — the class and activity diagrams used to implement the tracker
