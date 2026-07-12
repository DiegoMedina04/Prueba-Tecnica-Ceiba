# Diseño del Pipeline ETL/ELT Conceptual

El módulo implementa un pipeline de ingesta y procesamiento de datos que sienta las bases para un Data Lake.

## 1. Extracción (Extract)
Los aliados suben archivos CSV a través del API REST (`POST /api/v1/transactions/upload`). 
Fastify procesa el archivo multipart en memoria de forma transaccional.

## 2. Transformación y Validación (Transform)
- **Validación Sintáctica:** Zod asegura que cada fila cumpla con los tipos y formatos requeridos. Si una falla, se rechaza todo el lote (Short-circuit).
- **Validación de Negocio:** El `BusinessRulesService` evalúa las transacciones válidas contra el estado actual de la base de datos para aplicar las reglas RN-01 a RN-04.
- **Enriquecimiento:** Las transacciones sospechosas son "etiquetadas" (flagged) y separadas del flujo de liquidación normal.

## 3. Carga (Load)
El sistema realiza una carga dual:
1. **Ruta Operacional (OLTP):** Inserta las transacciones en PostgreSQL (TypeORM) para consultas en tiempo real y el dashboard de liquidación (`GET /api/v1/settlements`).
2. **Ruta Analítica (Data Lake):** Almacena el archivo CSV original en un Storage (emulado localmente, conceptualmente S3) particionado por `year/month/partner_id/`.
3. **Catálogo de Datos:** Se actualiza un manifiesto JSON (conceptualmente AWS Glue Data Catalog) registrando la nueva ingesta.

## Diagrama Conceptual ETL a Data Lake

```mermaid
graph LR
    A[Partner CSV] --> B(API Ingestion)
    B --> C{Validation & Business Rules}
    C -- Flagged --> D[(PostgreSQL: transactions_flagged)]
    C -- Valid --> E[(PostgreSQL: transactions)]
    C -- Valid --> F[Raw Storage S3]
    F --> G[ETL Job / Glue]
    G --> H[Parquet Data Lake]
    H --> I[Athena Analytics]
```
