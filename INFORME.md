# Informe — Semana 8: Backend con Docker, PostgreSQL y pgAdmin

## Objetivo

Automatizar localmente el despliegue de una aplicación backend con operaciones CRUD, PostgreSQL, pgAdmin, Docker y Docker Compose. La solución utiliza un Dockerfile multi-stage para mantener una imagen final más pequeña.

## Componentes de la solución

| Servicio | Función | Puerto local |
|---|---|---:|
| `backend` | API REST CRUD de tareas | `3000` |
| `postgres` | Base de datos persistente | No se expone al host |
| `pgadmin` | Administración visual de PostgreSQL | `5050` |

La tabla administrada por el backend es `tasks`, con los campos `id`, `title`, `description`, `completed` y `created_at`.

## Configuración de variables de entorno

Las credenciales y la configuración local se encuentran en `.env`. El archivo `.env.example` documenta las variables necesarias sin publicar contraseñas reales. El archivo `.env` está excluido mediante `.gitignore` y `.dockerignore`.

## Persistencia y conectividad

Docker Compose crea dos volúmenes:

- `postgres_data`: conserva la información de PostgreSQL aunque se elimine el contenedor.
- `pgadmin_data`: conserva la configuración de pgAdmin.

Los tres servicios se conectan por la red interna `backend_network`. El backend encuentra la base de datos con el hostname `postgres`, que corresponde al nombre del servicio de Compose.

## Dockerfile multi-stage

El Dockerfile está dividido en dos etapas. La primera instala las dependencias de producción con Node. La segunda copia únicamente las dependencias y el código fuente necesarios para ejecutar la API. Esto evita llevar archivos innecesarios a la imagen final y permite ejecutar el proceso con el usuario sin privilegios `node`.

## Ejecución

Desde la carpeta del proyecto:

```bash
docker compose up --build -d
```

Servicios disponibles:

- API: `http://localhost:3000`
- Estado de la API: `http://localhost:3000/health`
- pgAdmin: `http://localhost:5050`

Para detener el entorno:

```bash
docker compose down
```

## Pruebas del CRUD

Crear una tarea:

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Probar API\",\"description\":\"Tarea creada desde Docker\",\"completed\":false}"
```

Consultar tareas:

```bash
curl http://localhost:3000/tasks
```

Actualizar una tarea:

```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Probar API\",\"description\":\"Tarea actualizada\",\"completed\":true}"
```

Eliminar una tarea:

```bash
curl -X DELETE http://localhost:3000/tasks/1
```

## Evidencias sugeridas

1. Captura de `docker compose ps` mostrando los tres servicios activos.
2. Captura de `http://localhost:3000/health` con el estado `ok`.
3. Captura de pgAdmin conectado al servidor `postgres` y a la base `tasks_db`.
4. Captura de una prueba del endpoint `GET /tasks` o de una operación CRUD.

## Conclusión

Docker Compose permite levantar varios servicios relacionados con una sola configuración reproducible. Los volúmenes protegen la persistencia de PostgreSQL y pgAdmin, mientras que la red interna permite que el backend se conecte a la base sin exponerla innecesariamente. El uso de un Dockerfile multi-stage reduce el contenido de la imagen final y mejora la automatización del despliegue.
