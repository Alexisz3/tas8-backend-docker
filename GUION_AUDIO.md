# Guion para audio (aprox. 75–90 segundos)

En esta semana aprendí a automatizar el despliegue de una aplicación backend usando Docker y Docker Compose. La solución está formada por tres servicios: una API backend, una base de datos PostgreSQL y pgAdmin, que sirve para administrar visualmente la base de datos.

El backend implementa un CRUD de tareas. Esto significa que puede crear, consultar, actualizar y eliminar registros de la tabla tasks. Para conectarse a PostgreSQL se utilizan variables de entorno definidas en un archivo .env. De esta manera, los datos de conexión no se escriben directamente en el código fuente ni en el archivo docker-compose.yml.

También aprendí la importancia de los volúmenes. El volumen de PostgreSQL conserva la información aunque el contenedor se detenga o se vuelva a crear. Además, Docker Compose crea una red interna que permite que el backend encuentre la base de datos usando el nombre del servicio postgres.

Finalmente, utilicé un Dockerfile multi-stage. La primera etapa instala las dependencias y la segunda crea una imagen final más pequeña, con solo lo necesario para ejecutar la API. Esto mejora la organización, la seguridad y la facilidad para reproducir el proyecto en otra computadora.
