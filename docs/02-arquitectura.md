# Arquitectura del Sistema

## Información General

El sistema será desarrollado siguiendo una arquitectura desacoplada (Frontend + Backend), permitiendo una mejor organización del código, escalabilidad y facilidad de mantenimiento.

La comunicación entre el Frontend y el Backend se realizará mediante una API REST.

---

# Arquitectura General

```
Usuario
      │
      ▼
Frontend (React + Vite)
      │
      ▼
API REST (Laravel 12)
      │
      ▼
MySQL
```

---

# Tecnologías

## Frontend

- React
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- shadcn/ui
- Lucide React

---

## Backend

- Laravel 12
- Eloquent ORM
- API REST
- Laravel Sanctum (autenticación basada en cookies para SPA)
- Usuario administrador único en la primera versión
- Validaciones mediante Form Request

---

## Base de Datos

- MySQL

---

## Almacenamiento

El sistema permitirá almacenar:

- Fotografías de los conductores.
- Fotografías de las unidades.
- Archivos futuros relacionados con el sistema.

Las imágenes deberán almacenarse en el servidor y únicamente se guardará la ruta del archivo en la base de datos.

---

# Arquitectura del Proyecto

El proyecto estará dividido en dos aplicaciones independientes.

## Frontend

Responsable de:

- Interfaces gráficas.
- Navegación.
- Formularios.
- Consumo de la API.
- Validaciones visuales.
- Experiencia del usuario.

---

## Backend

Responsable de:

- Lógica de negocio.
- Autenticación.
- Base de datos.
- Validaciones.
- Gestión de archivos.
- API REST.

---

# Comunicación

Toda comunicación entre Frontend y Backend deberá realizarse mediante solicitudes HTTP utilizando JSON.

No se permitirá acceso directo a la base de datos desde el Frontend.

---

# Organización del Código

Cada módulo deberá estar separado.

Ejemplo:

- Login
- Dashboard
- Personas
- Unidades
- Configuración

Cada módulo deberá ser independiente y reutilizable.

---

# Componentes

Todos los componentes del Frontend deberán ser reutilizables.

Ejemplos:

- Botones
- Inputs
- Tablas
- Cards
- Modales
- Alertas
- Formularios

No se deberá duplicar código.

---

# API REST

La API deberá seguir buenas prácticas REST.

Ejemplos:

GET

POST

PUT

DELETE

PATCH

Las respuestas deberán utilizar formato JSON.

---

# Seguridad

El sistema deberá implementar:

- Contraseñas cifradas.
- Validación de datos.
- Protección contra SQL Injection.
- Protección contra XSS.
- Protección CSRF cuando corresponda.
- Manejo seguro de sesiones.

---

# Base de Datos

La base de datos deberá estar normalizada.

Las relaciones deberán utilizar claves foráneas cuando corresponda.

No se deberá duplicar información.

---

# Manejo de Archivos

Las fotografías deberán almacenarse en carpetas organizadas.

Ejemplo:

/storage/conductores/

/storage/unidades/

La base de datos almacenará únicamente la ruta del archivo.

---

# Escalabilidad

El sistema deberá permitir agregar fácilmente nuevos módulos como:

- Rutas
- Mantenimientos
- Reportes
- Usuarios
- Roles
- Permisos
- Notificaciones

sin afectar la estructura existente.

---

# Convenciones

Se utilizarán nombres descriptivos para:

- Variables
- Funciones
- Componentes
- Archivos
- Carpetas
- Controladores
- Modelos

---

# Buenas Prácticas

Durante todo el desarrollo deberán seguirse los siguientes principios:

- Código limpio.
- Componentes reutilizables.
- Separación de responsabilidades.
- Arquitectura consistente.
- Fácil mantenimiento.
- Escalabilidad.
- Legibilidad del código.

---

# Objetivo

Esta arquitectura servirá como guía principal durante todo el desarrollo del sistema y cualquier nueva funcionalidad deberá respetar esta estructura.