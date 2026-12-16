INSERT INTO balances (account_id, balance, held)
SELECT
    a.id,
    (
        SELECT COALESCE(SUM(CASE WHEN t.account_to = a.id THEN t.amount ELSE -t.amount END), 0)
        FROM transactions t
        WHERE t.status = 'COMPLETED'
          AND (t.account_to = a.id OR t.account_from = a.id)
    ) AS balance,
    (
        SELECT COALESCE(SUM(t.amount - (
            SELECT COALESCE(SUM(tt.amount), 0)
            FROM transactions tt
            WHERE tt.parent_id = t.id
              AND tt.status = 'COMPLETED'
        )), 0)
        FROM transactions t
        WHERE t.status = 'HELD'
          AND t.account_from = a.id
          AND NOT EXISTS (
              SELECT 1
              FROM transactions tt
              WHERE tt.parent_id = t.id
                AND tt.status = 'FAILED'
          )
    ) AS held
FROM accounts a;
