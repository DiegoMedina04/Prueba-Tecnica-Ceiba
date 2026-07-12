-- ==========================================
-- QUERY 1: Liquidación mensual por aliado en Redshift
-- ==========================================

SELECT 
    partner_id, 
    partner_name, 
    TO_CHAR(transaction_date, 'YYYY-MM') AS year_month, 
    SUM(points_earned) AS total_earned, 
    SUM(points_redeemed) AS total_redeemed, 
    SUM(points_earned) - SUM(points_redeemed) AS net_owed
FROM transactions
WHERE transaction_date >= ADD_MONTHS(CURRENT_DATE, -12)
GROUP BY partner_id, partner_name, TO_CHAR(transaction_date, 'YYYY-MM')
ORDER BY year_month DESC, partner_id;


-- ==========================================
-- QUERY 2: Estrategia de Optimización para Athena/Parquet
-- ==========================================
/*
Estrategias de reducción de costos:
1. Particionamiento: Particionar los datos en S3 por `year`, `month`, y `partner_id`. 
   Esto permite que Athena escanee solo los archivos necesarios mediante predicados en la cláusula WHERE.
2. Formato Columnar (Parquet): Al usar Parquet, Athena escanea únicamente las columnas especificadas en el SELECT (ej. points_earned), 
   ignorando columnas innecesarias (ej. transaction_id). Esto reduce drásticamente los datos leídos.
3. Compresión: Usar compresión Snappy en Parquet reduce el tamaño de los datos almacenados en S3 y los datos que viajan por red.

Por qué Parquet reduce costos vs CSV:
- Columnar: Solo lee las columnas necesarias (Proyección de columnas).
- Predicate Pushdown: El filtrado por bloque se hace a nivel de archivo/fila antes de escanear, evitando procesar datos no relevantes.
- Tamaño: Es más pequeño y requiere menos ancho de banda y costo de escaneo ($5 por TB escaneado en Athena).
*/

-- Consulta Optimizada (asumiendo tabla particionada)
SELECT 
    partner_id, 
    partner_name, 
    concat(cast(year as varchar), '-', cast(month as varchar)) as year_month,
    SUM(points_earned) AS total_earned, 
    SUM(points_redeemed) AS total_redeemed, 
    SUM(points_earned) - SUM(points_redeemed) AS net_owed
FROM fincard_loyalty_transactions
WHERE year = extract(year from current_date) 
  AND month = extract(month from current_date)
GROUP BY partner_id, partner_name, year, month;


-- ==========================================
-- QUERY 3: Detección de anomalías
-- ==========================================

WITH MonthlySettlements AS (
    SELECT 
        partner_id,
        TO_CHAR(transaction_date, 'YYYY-MM') AS year_month,
        SUM(points_earned) - SUM(points_redeemed) AS net_points
    FROM transactions
    GROUP BY partner_id, TO_CHAR(transaction_date, 'YYYY-MM')
),
ComparedSettlements AS (
    SELECT 
        partner_id,
        year_month,
        net_points,
        LAG(net_points) OVER(PARTITION BY partner_id ORDER BY year_month) AS prev_net_points
    FROM MonthlySettlements
)
SELECT 
    partner_id,
    year_month,
    net_points,
    prev_net_points,
    ROUND(((net_points - prev_net_points) / NULLIF(prev_net_points, 0)) * 100, 2) AS percent_change
FROM ComparedSettlements
WHERE prev_net_points IS NOT NULL
  AND ABS(((net_points - prev_net_points) / NULLIF(prev_net_points, 0))) > 0.50;
