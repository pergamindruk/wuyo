-- WUYO Lab: Wyceny, folia DTF liczona z metrów na rolce 58 cm (02.12.2026).
-- Ceny netto za metr bieżący wg długości zamówienia. Moduł liczy × 1,23.
-- Stary wpis folia_dtf (koszt za 1 nadruk) przestaje być używany.
DELETE FROM quote_costs WHERE key = 'folia_dtf';
INSERT INTO quote_costs (key, label, unit, cost_grosze, note) VALUES
    ('folia_m_1',  'Folia DTF 58 cm, 1–5 m',   'm', 2800, 'stan 02.12.2026'),
    ('folia_m_6',  'Folia DTF 58 cm, od 6 m',  'm', 2600, 'stan 02.12.2026'),
    ('folia_m_50', 'Folia DTF 58 cm, od 50 m', 'm', 2100, 'stan 02.12.2026')
ON CONFLICT (key) DO NOTHING;
