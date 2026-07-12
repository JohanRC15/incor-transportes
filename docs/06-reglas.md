# Reglas de Desarrollo

## Objetivo

Este documento establece las reglas que deberán respetarse durante todo el desarrollo del Sistema de Gestión de Transporte INCOR Transportes.

Todas las nuevas funcionalidades deberán seguir estas reglas para mantener la calidad, consistencia y escalabilidad del proyecto.

---

# Reglas Generales

- Analizar el contexto antes de generar código.
- Revisar la documentación ubicada en la carpeta `docs` antes de implementar cualquier funcionalidad.
- No asumir información que no esté documentada.
- Si existe alguna duda o ambigüedad, solicitar aclaración antes de implementar.
- Mantener consistencia en todo el proyecto.

---

# Código

- Escribir código limpio y fácil de leer.
- Evitar código duplicado.
- Utilizar componentes reutilizables.
- Utilizar nombres descriptivos.
- Mantener funciones pequeñas y con una única responsabilidad.
- No crear archivos innecesarios.
- No eliminar funcionalidades existentes sin autorización.

---

# Frontend

- Mantener una interfaz moderna y profesional.
- Utilizar React como framework principal.
- Utilizar Tailwind CSS para los estilos.
- Utilizar componentes reutilizables.
- Mantener diseño responsive.
- No escribir estilos repetidos.

---

# Backend

- Utilizar Laravel como framework principal.
- Seguir arquitectura MVC.
- Utilizar Eloquent ORM.
- Utilizar Form Request para validaciones.
- Mantener la lógica de negocio fuera de las vistas.

---

# Base de Datos

- No duplicar información.
- Utilizar relaciones mediante claves foráneas cuando corresponda.
- Mantener una base de datos normalizada.
- Diseñar pensando en futuras ampliaciones.
- No almacenar imágenes directamente en la base de datos.

---

# Fotografías

Las fotografías deberán almacenarse en carpetas organizadas.

Ejemplo:

- conductores/
- unidades/

La base de datos almacenará únicamente la ruta del archivo.

---

# Formularios

Todos los formularios deberán:

- Validar datos obligatorios.
- Mostrar mensajes claros de error.
- Mostrar mensajes de éxito.
- Evitar registros duplicados cuando sea posible.

---

# Interfaz

Mantener consistencia en:

- Colores.
- Tipografía.
- Botones.
- Tablas.
- Cards.
- Iconos.
- Formularios.

No mezclar diferentes estilos visuales.

---

# Modal de Conductores

La edición de un conductor deberá realizarse mediante un Modal de gran tamaño.

El modal contendrá inicialmente las siguientes pestañas:

- Datos Personales
- Vencimientos
- Fondo de Ahorro
- Carnet de Vacunación
- Historial de Sanciones
- Aval Interno

Cada pestaña deberá estar desacoplada para facilitar futuras ampliaciones.

---

# Experiencia de Usuario

El sistema deberá:

- Ser intuitivo.
- Requerir pocos clics para realizar tareas.
- Mostrar información importante de forma visual.
- Reducir la cantidad de pasos innecesarios.

---

# Seguridad

Implementar:

- Contraseñas cifradas.
- Validación de entradas.
- Protección contra SQL Injection.
- Protección contra XSS.
- Manejo seguro de sesiones.

---

# Rendimiento

- Evitar consultas innecesarias.
- Optimizar consultas a la base de datos.
- Reutilizar componentes.
- Cargar únicamente la información necesaria.

---

# Escalabilidad

Todo el desarrollo deberá permitir agregar fácilmente nuevos módulos sin modificar la estructura existente.

Ejemplos:

- Rutas
- Mantenimientos
- SOAT
- Usuarios
- Roles
- Permisos
- Reportes

---

# Documentación

Cuando se agregue una nueva funcionalidad importante, deberá actualizarse la documentación correspondiente en la carpeta `docs`.

---

# Regla Principal

Antes de generar código, analizar siempre la documentación del proyecto.

La carpeta `docs` será la fuente principal de información durante todo el desarrollo.

No se deberán tomar decisiones que contradigan la documentación sin autorización del usuario.