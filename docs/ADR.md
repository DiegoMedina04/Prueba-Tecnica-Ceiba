# Architecture Decision Record (ADR)

## ADR 1: Uso de Arquitectura Hexagonal
- **Contexto:** El proyecto maneja reglas de negocio complejas (límites de transacciones, fechas, volúmenes) que pueden cambiar con el tiempo.
- **Decisión:** Implementar Arquitectura Hexagonal aislando el dominio de los adaptadores de infraestructura (Fastify, TypeORM, FS).
- **Consecuencias:** Mayor cantidad de archivos y boilerplate inicial, pero garantiza testabilidad y mantenibilidad a largo plazo.

## ADR 2: Uso de TypeORM con Migraciones Manuales
- **Contexto:** Se requiere un ORM para Postgres.
- **Decisión:** Usar TypeORM. Se prohíbe `synchronize: true` para evitar alteraciones accidentales en producción. Las migraciones deben ser explícitas.
- **Consecuencias:** Requiere un paso adicional en CI/CD para ejecutar migraciones, pero asegura la integridad de la base de datos.

## ADR 3: Omisión de Autenticación
- **Contexto:** El enunciado especifica explícitamente no implementar autenticación.
- **Decisión:** Los endpoints de carga y consulta están abiertos. 
- **Consecuencias:** Facilita la revisión técnica del módulo core de liquidación. En un escenario real, esto se manejaría mediante un API Gateway o middleware de Fastify.

## ADR 4: Emulación Local de S3 y Glue
- **Contexto:** El sistema final operará en AWS, pero requiere ejecución local simplificada.
- **Decisión:** Se crearon adaptadores `LocalFileStorageService` y `LocalCatalogService` que implementan las interfaces del dominio, guardando archivos en directorios locales.
- **Consecuencias:** El core no sabe dónde se guardan los archivos. Cambiar a AWS S3 real solo requiere crear un `S3StorageService` e inyectarlo en el contenedor.

## ADR 5: Uso de UUID v4 para Identificadores
- **Contexto:** Se necesitan IDs únicos para transacciones y lotes de procesamiento.
- **Decisión:** Utilizar UUID v4 en lugar de enteros autoincrementales.
- **Consecuencias:** Previene predicción de IDs, facilita la migración y consolidación de bases de datos, aunque ocupa ligeramente más espacio en disco.
