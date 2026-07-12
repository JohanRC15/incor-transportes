# 08 - Contratos de la API (API Contract)

Este documento define la estructura estandarizada de comunicación (contrato) entre el Frontend (React) y el Backend (Laravel) para el sistema INCOR Transportes.

---

## 1. Modelos de Datos Principales

### 1.1 Usuario (User)
Representa al administrador del sistema.
- `id` (int)
- `usuario` (string, unique)
- `correo` (string, unique)
- `password` (string, hidden)

### 1.2 Persona (Conductor)
Representa a los conductores registrados en la base de datos.
- `id` (int)
- `codigo` (string, unique)
- `numero_documento` (string, unique)
- `apellidos` (string)
- `nombres` (string)
- `celular` (string, nullable)
- `puntos` (int, default: 0) - Informativo
- `estado` (enum: 'ACTIVO', 'INACTIVO')
- `foto_url` (string, nullable)
- `deleted_at` (timestamp, nullable) - SoftDelete

### 1.3 Unidad (Vehículo)
Representa a los vehículos de transporte.
- `id` (int)
- `placa` (string, unique)
- `codigo_unidad` (string, unique)
- `propietario` (string)
- `estado` (enum: 'ACTIVO', 'INACTIVO')
- `foto_url` (string, nullable)
- `deleted_at` (timestamp, nullable) - SoftDelete

---

## 2. DTOs (Data Transfer Objects)

Los DTOs definen la forma exacta en la que viaja la información entre el cliente y el servidor. Se utilizará la convención **camelCase** en todo el JSON (Laravel transformará automáticamente snake_case a camelCase en sus Resources, y el Frontend enviará camelCase).

### 2.1 PersonaDTO (Lectura / Respuesta)
```json
{
  "id": 1,
  "codigo": "COND-001",
  "numeroDocumento": "76543210",
  "apellidos": "Pérez",
  "nombres": "Juan",
  "celular": "987654321",
  "puntos": 100,
  "estado": "ACTIVO",
  "fotoUrl": "http://localhost:8000/storage/conductores/1-perfil.jpg"
}
```

### 2.2 PersonaFormDTO (Escritura / Petición)
```json
{
  "codigo": "COND-001",
  "numeroDocumento": "76543210",
  "apellidos": "Pérez",
  "nombres": "Juan",
  "celular": "987654321",
  "estado": "ACTIVO"
}
```

---

## 3. Formato Estándar de Respuestas

Todas las peticiones exitosas (200, 201) devolverán el siguiente esquema JSON unificado:

```json
{
  "success": true,
  "message": "Operación realizada correctamente.",
  "data": { ... },
  "errors": null
}
```

---

## 4. Formato Estándar de Errores

Para respuestas fallidas, `success` será `false` y `data` será `null`. La propiedad `errors` contendrá detalles si aplican (ej. validaciones).

```json
{
  "success": false,
  "message": "Los datos proporcionados no son válidos.",
  "data": null,
  "errors": {
    "numeroDocumento": ["El número de documento ya está registrado."]
  }
}
```

---

## 5. Estructura de Paginación

Cuando se soliciten listados (GET /personas, GET /unidades), el atributo `data` contendrá la información paginada nativa de Laravel formateada:

```json
{
  "success": true,
  "message": "Listado obtenido correctamente.",
  "data": {
    "items": [
      { "id": 1, "nombres": "Juan" },
      { "id": 2, "nombres": "Carlos" }
    ],
    "meta": {
      "currentPage": 1,
      "perPage": 15,
      "total": 45,
      "lastPage": 3
    }
  },
  "errors": null
}
```

---

## 6. Subida y Almacenamiento de Fotografías

- **Método**: `POST` con `Content-Type: multipart/form-data`.
- **Estructura**: El campo del archivo se llamará `foto`.
- **Almacenamiento**: Se utilizará el disco `public` de Laravel Storage (`storage/app/public/conductores` y `storage/app/public/unidades`).
- **Respuesta API**: La API **no** devolverá el binario de la imagen. Guardará la imagen y actualizará el registro en BD. Devolverá el registro actualizado con el `foto_url` absoluto.

Ejemplo respuesta de subida de foto:
```json
{
  "success": true,
  "message": "Fotografía actualizada exitosamente.",
  "data": {
    "fotoUrl": "http://localhost:8000/storage/conductores/cond-001.jpg"
  },
  "errors": null
}
```

---

## 7. Convenciones de Nombres JSON

- **Frontend**: Envia peticiones y recibe respuestas usando exclusivamente `camelCase`.
- **Backend**: Laravel almacenará en base de datos usando `snake_case`, pero los FormRequests aceptarán `camelCase` y los API Resources emitirán en `camelCase`.

---

## 8. Endpoints REST

### Autenticación
- `POST /api/login` - Inicia sesión (establece cookie Sanctum).
- `POST /api/logout` - Cierra sesión.
- `GET /api/me` - Retorna la información del usuario actual.

### Personas
- `GET /api/personas` - Listado paginado de personas.
- `POST /api/personas` - Crea una nueva persona.
- `GET /api/personas/{id}` - Obtiene detalle de una persona.
- `PUT /api/personas/{id}` - Actualiza una persona.
- `DELETE /api/personas/{id}` - Elimina lógicamente una persona.
- `POST /api/personas/importar-excel` - Procesa el archivo Excel.
- `POST /api/personas/{id}/foto` - Sube o actualiza la foto de perfil.

### Unidades
- `GET /api/unidades` - Listado paginado de unidades.
- `POST /api/unidades` - Crea una nueva unidad.
- `GET /api/unidades/{id}` - Obtiene detalle de una unidad.
- `PUT /api/unidades/{id}` - Actualiza una unidad.
- `DELETE /api/unidades/{id}` - Elimina lógicamente una unidad.
- `POST /api/unidades/{id}/foto` - Sube o actualiza la foto de la unidad.

### Configuración
- `GET /api/configuracion` - Obtiene parámetros generales.
- `PUT /api/configuracion` - Actualiza parámetros o contraseña del Admin.

---

## 9. Estructura de Validaciones (Backend)

Laravel utilizará `FormRequests`. Si la validación falla, se lanzará una `ValidationException` que un middleware o el `Handler.php` interceptará para formatearlo al **Formato Estándar de Errores** (con código HTTP 422). No se hará lógica de validación en los Controladores.

---

## 10. Códigos HTTP Estándar

- `200 OK`: Operaciones exitosas de lectura (GET) o actualización (PUT).
- `201 Created`: Recurso creado exitosamente (POST).
- `400 Bad Request`: Petición malformada o lógica de negocio inválida.
- `401 Unauthorized`: Usuario no autenticado (sesión expirada o no existe).
- `403 Forbidden`: Usuario autenticado pero sin permisos.
- `404 Not Found`: Recurso no encontrado (ej. Persona no existe).
- `422 Unprocessable Entity`: Fallo en las validaciones de datos (FormRequests).
- `500 Internal Server Error`: Errores no controlados del servidor.

---

## 11. Estructura de Consumo Axios (Frontend)

El Frontend consumirá la API mediante un servicio base y servicios modulares, encapsulando la lógica de las respuestas y transformando el JSON estandarizado.

```javascript
// Ejemplo de servicio
import api from './api';

export const PersonaService = {
  getAll: async (page = 1) => {
    const response = await api.get(`/personas?page=${page}`);
    return response.data.data; // Devuelve el { items, meta }
  },
  create: async (data) => {
    const response = await api.post('/personas', data);
    return response.data; // Devuelve { success, message, data }
  }
}
```

---

## 12. Convenciones Adicionales

- **Fechas**: La API siempre retornará fechas en formato ISO 8601 UTC (`YYYY-MM-DDTHH:mm:ss.sssZ`). El Frontend se encargará de formatearlas a la zona horaria local.
- **Estados**: Se utilizarán Strings en Mayúsculas (`ACTIVO`, `INACTIVO`) en lugar de booleanos (`1`, `0`) para mejorar la legibilidad y prever futuros estados (ej. `SUSPENDIDO`).
- **SoftDeletes**: Las consultas (GET) no devolverán registros eliminados salvo que se explicite en algún endpoint futuro. El Frontend no debe preocuparse por filtrar los eliminados.
