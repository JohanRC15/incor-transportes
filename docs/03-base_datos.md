# Base de Datos

## Información General

La base de datos almacenará toda la información del sistema de gestión de transporte.

Inicialmente estará compuesta por cuatro tablas principales:

- usuarios
- personas
- documentos
- unidades

La información inicial de los conductores será importada desde el archivo Excel "ReportePersonal".

La base de datos deberá diseñarse para permitir futuras ampliaciones sin modificar la estructura principal.

---

# Tabla: usuarios

Esta tabla almacenará los usuarios que podrán acceder al sistema.

Inicialmente existirá un único usuario administrador.

Campos principales:

- id
- nombre
- usuario (único)
- correo (único)
- contraseña
- rol
- estado (Activo, Inactivo)
- created_at
- updated_at
- deleted_at (Soft Delete)

---

# Tabla: personas

Esta tabla almacenará la información general de los conductores.

Campos principales:

- id
- codigo (único)
- nombres
- nacionalidad
- tipo_documento
- numero_documento (único)
- fecha_nacimiento
- planilla
- telefono_personal
- telefono_hogar
- telefono_otro
- tipo
- ruta
- aval
- estado (Activo, Inactivo, Retirado, Suspendido)
- fecha_ingreso
- fecha_ultimo_dia_laboral
- puntos (informativo, sin lógica de negocio en v1)
- fecha_actualizacion_puntos
- fotografia
- observaciones
- created_at
- updated_at
- deleted_at (Soft Delete)

La fotografía almacenará únicamente la ruta del archivo.

---

# Tabla: documentos

Cada conductor podrá tener múltiples documentos.

Campos principales:

- id
- persona_id
- tipo_documento
- fecha_emision
- fecha_vencimiento
- estado (Vigente, Por vencer, Vencido)
- observaciones
- created_at
- updated_at
- deleted_at (Soft Delete)

Tipos de documento previstos:

- Licencia de conducir
- Documento Nacional de Identidad
- Educación vial
- Psicosomático
- Credencial
- Código CAC
- Carnet de extranjería
- Curso de actualización
- Contrato laboral

En futuras versiones podrán agregarse nuevos tipos de documentos sin modificar la estructura de la base de datos.

---

# Tabla: unidades

Almacenará la información de las unidades de transporte.

Campos principales:

- id
- codigo_unidad (único)
- placa (única)
- marca
- modelo
- año
- capacidad
- ruta
- estado (Activa, Inactiva, En mantenimiento)
- fotografia
- observaciones
- created_at
- updated_at
- deleted_at (Soft Delete)

La fotografía almacenará únicamente la ruta del archivo.

---

# Relaciones

usuarios

(No posee relaciones directas en la primera versión.)

personas

1 persona puede tener muchos documentos.

documentos

Pertenece a una persona.

unidades

No posee relaciones directas en la primera versión.

---

# Importación desde Excel

La información existente en el archivo Excel "ReportePersonal" será utilizada para poblar inicialmente la tabla personas.

Los datos relacionados con documentos serán transformados durante el proceso de importación para almacenarse en la tabla documentos.

---

# Fotografías

El sistema permitirá subir fotografías para:

- Conductores.
- Unidades.

Las imágenes serán almacenadas en el servidor.

La base de datos únicamente almacenará la ruta del archivo.

---

# Integridad

La base de datos deberá garantizar:

- No duplicar información.
- Mantener relaciones mediante claves foráneas.
- Evitar registros huérfanos.
- Validar datos obligatorios.

---

# Eliminación

La eliminación de registros será lógica (Soft Delete).

Los registros no se eliminarán físicamente de la base de datos.

Se utilizará el trait SoftDeletes de Laravel y el campo deleted_at en todas las tablas principales.

---

# Campos Únicos

Los siguientes campos deberán ser únicos:

Personas:

- codigo
- numero_documento

Unidades:

- placa
- codigo_unidad

Usuarios:

- usuario
- correo

---

# Escalabilidad

La estructura permitirá agregar nuevas tablas como:

- rutas
- mantenimientos
- revisiones técnicas
- soat
- seguros
- notificaciones
- historial
- auditoría

sin afectar la estructura principal.

---

# Objetivo

La base de datos deberá ser flexible, organizada y preparada para el crecimiento futuro del sistema.