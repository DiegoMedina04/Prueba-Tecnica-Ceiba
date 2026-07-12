# FinCard Points and Partners Settlement Module

## Descripción

Módulo backend en Node.js y TypeScript para el procesamiento y liquidación de puntos de lealtad de la fintech ficticia FinCard. Implementa la carga de archivos CSV de transacciones, validación de reglas de negocio, almacenamiento de datos, y generación de reportes de liquidación.

## Tecnologías Utilizadas

- **Runtime:** Node.js 20 LTS
- **Lenguaje:** TypeScript
- **Framework HTTP:** Fastify
- **Gestor de Paquetes:** npm
- **Base de Datos:** PostgreSQL
- **ORM:** TypeORM
- **Validación:** Zod
- **Testing:** Vitest
- **Contenedores:** Docker & Docker Compose

## Requisitos Previos

- Node.js 20 LTS
- Docker y Docker Compose
- PostgreSQL 15 (si se ejecuta sin Docker)
- npm o yarn

## Variables de Entorno

Crear un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# Base de Datos
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=fincard_db

# Puerto del Servidor
PORT=3000
```

## API Endpoints

| Método | Endpoint                      | Descripción                           |
| ------ | ----------------------------- | ------------------------------------- |
| POST   | `/api/transactions/upload`    | Carga de archivo CSV de transacciones |
| GET    | `/api/settlements/:partnerId` | Obtener liquidación por partner       |
| GET    | `/api/reports/monthly`        | Reporte mensual de puntos             |

## Comandos Útiles

```bash
# Desarrollo
npm run dev          # Inicia en modo desarrollo con hot-reload
npm run build        # Compila TypeScript a JavaScript
npm start            # Ejecuta la versión compilada

# Testing
npm test             # Ejecuta pruebas unitarias
npm run test:watch   # Ejecuta pruebas en modo watch
npm run test:coverage # Genera reporte de cobertura

# Base de Datos
npm run migration:generate  # Genera nueva migración
npm run migration:run       # Ejecuta migraciones pendientes
```

## Ejecución Local

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Levantar la infraestructura (Base de Datos):

   ```bash
   docker-compose up -d postgres
   ```

3. (Opcional) Ejecutar la aplicación en modo desarrollo:

   ```bash
   npm run dev
   ```

4. Levantar la aplicación completa con Docker Compose:
   ```bash
   docker-compose up --build
   ```

---

### 6. **Migraciones de Base de Datos**

````markdown
## Migraciones

Las migraciones se manejan con TypeORM:

```bash

# Ejecutar migraciones
npm run migration:run

```
````

## Ejemplo de Uso

```bash
# Subir archivo CSV
curl -X POST http://localhost:3000/api/transactions/upload \
  -F "file=@transactions.csv"

# Obtener liquidación de un partner
curl http://localhost:3000/api/settlements/PART01
```

## Arquitectura Hexagonal

Se decidió utilizar la **Arquitectura Hexagonal (Ports & Adapters)** para desacoplar las reglas de negocio de los detalles técnicos y frameworks (Fastify, TypeORM, S3). Esto garantiza:

- **Alta testabilidad:** Las reglas de negocio se pueden probar unitariamente sin base de datos ni HTTP.
- **Mantenibilidad:** El código está fuertemente estructurado por su propósito (dominio, aplicación, infraestructura, interfaces).

```

```

```

```
