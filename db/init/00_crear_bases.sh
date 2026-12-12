#!/bin/bash
# Crea una base de datos por servicio (patrón Database per Service) y carga su esquema.
set -e
for base in auth_db pedidos_db entregas_db; do
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres -c "CREATE DATABASE $base;"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$base" -f "/schemas/$base.sql"
done
