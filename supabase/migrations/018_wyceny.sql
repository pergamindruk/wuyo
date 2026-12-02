-- ============================================================
-- WUYO Lab: Wyceny indywidualne (02.12.2026)
-- quote_costs: koszty zakupu materiałów (NETTO z faktury, grosze za jednostkę).
-- Moduł liczy je × 1,23, bo przy zwolnieniu z VAT nie odliczasz VAT od zakupów.
-- Wyceny zapisują się w ai_generations (input_data.kind = 'wycena').
-- ============================================================

CREATE TABLE IF NOT EXISTS quote_costs (
    key          TEXT         PRIMARY KEY,
    label        TEXT         NOT NULL,
    unit         TEXT         NOT NULL DEFAULT 'szt.',
    cost_grosze  INTEGER      NOT NULL DEFAULT 0 CHECK (cost_grosze >= 0),
    note         TEXT,
    updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

ALTER TABLE quote_costs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "quote_costs_authenticated_all" ON quote_costs;
CREATE POLICY "quote_costs_authenticated_all" ON quote_costs
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

INSERT INTO quote_costs (key, label, unit, cost_grosze, note) VALUES
    ('koszulka',        'Koszulka (najpopularniejsza)',  'szt.', 1930, 'stan 02.12.2026, gramatury jeszcze w trakcie'),
    ('bluza',           'Bluza',                         'szt.', 7950, 'stan 02.12.2026'),
    ('czapka',          'Czapka',                        'szt.', 0,    'uzupełnij'),
    ('folia_dtf',       'Folia DTF (1 nadruk)',          'szt.', 0,    'uzupełnij'),
    ('druk_wizytowka',  'Materiał: wizytówka / voucher', 'szt.', 90,   'szacunek z CENNIK.md 2.1 (45 zł / 50 szt.)'),
    ('druk_ulotka_a5',  'Materiał: ulotka A5',           'szt.', 90,   'szacunek jak wizytówki, do sprawdzenia'),
    ('druk_naklejka',   'Materiał: naklejka',            'szt.', 0,    'uzupełnij'),
    ('domena_hosting',  'Domena + hosting, 1. rok',      'strona', 0,  'uzupełnij (Seohost SH2 37 zł + domena)')
ON CONFLICT (key) DO NOTHING;
