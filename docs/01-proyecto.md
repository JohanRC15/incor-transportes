# Proyecto: Sistema de Gestión de Transporte - INCOR Transportes

## Información General

**Nombre del Proyecto:** Sistema de Gestión de Transporte - INCOR Transportes

**Versión:** 1.0

**Estado:** En desarrollo

**Tipo de aplicación:** Sistema Web

---

# Descripción

El Sistema de Gestión de Transporte de INCOR Transportes tiene como finalidad digitalizar el registro y administración de la información relacionada con los conductores y las unidades de transporte de la empresa.

Actualmente, la información de los conductores se almacena en archivos de Microsoft Excel, lo que dificulta el control, actualización y consulta de los datos. El sistema reemplazará este proceso manual mediante una aplicación web moderna, intuitiva y segura.

La primera versión del sistema estará enfocada en la administración de conductores y unidades, permitiendo posteriormente incorporar nuevos módulos según las necesidades de la empresa.

---

# Objetivo General

Desarrollar una aplicación web moderna que permita gestionar de manera eficiente la información de los conductores y las unidades de transporte, centralizando la información en una base de datos y facilitando su administración.

---

# Objetivos Específicos

- Centralizar la información de los conductores.
- Gestionar el registro de unidades de transporte.
- Facilitar la búsqueda y actualización de información.
- Controlar el vencimiento de documentos importantes.
- Mostrar información resumida mediante un Dashboard.
- Reducir el uso de archivos Excel como principal fuente de información.

---

# Usuarios del Sistema

## Administrador

El sistema contará inicialmente con un único usuario administrador, quien tendrá acceso completo a todas las funcionalidades.

En futuras versiones podrán agregarse otros usuarios con distintos niveles de permisos.

---

# Módulos del Sistema

## Login

Permite el acceso seguro al sistema mediante usuario y contraseña.

---

## Dashboard

Mostrará información resumida del sistema mediante indicadores y tarjetas.

Ejemplos:

- Total de conductores.
- Total de unidades.
- Conductores activos.
- Documentos próximos a vencer.
- Últimos registros actualizados.

---

## Personas

Permitirá administrar la información de los conductores.

Funciones principales:

- Registrar conductor.
- Subir y actualizar fotografía del conductor.
- Editar información personal.
- Buscar conductor.
- Gestionar documentos.
- Visualizar fechas de vencimiento de documentos.
- Actualizar información.
- Consultar historial de cambios.
---

## Unidades

Permitirá administrar las unidades de transporte de la empresa.

Funciones principales:

- Registrar unidad.
- Editar información.
- Buscar unidad.
- Cambiar estado.
- Consultar información.

---

## Configuración

Permitirá administrar los parámetros generales del sistema.

Inicialmente incluirá:

- Cambio de contraseña del administrador.
- Información de la empresa.

---

# Fuente de Datos

La información inicial de los conductores proviene de un archivo Microsoft Excel denominado "ReportePersonal", el cual contiene aproximadamente 20 registros.

Estos registros serán utilizados para poblar inicialmente la base de datos del sistema.

---

# Alcance de la Primera Versión

La primera versión incluirá:

- Inicio de sesión.
- Dashboard.
- Gestión de conductores.
- Gestión de unidades.
- Configuración básica.
- Base de datos MySQL.

No se contempla inicialmente:

- Aplicación móvil.
- Múltiples roles de usuario.
- Integración con otros sistemas.
- Notificaciones por correo electrónico.

---

# Objetivos de Calidad

Durante el desarrollo del sistema deberán cumplirse los siguientes criterios:

- Código limpio y organizado.
- Diseño moderno y profesional.
- Interfaz responsive.
- Fácil mantenimiento.
- Escalabilidad para futuras funcionalidades.
- Componentes reutilizables.
- Validación de datos.
- Seguridad en el acceso al sistema.

---

# Futuras Mejoras

El sistema podrá ampliarse posteriormente con funcionalidades como:

- Gestión de rutas.
- Gestión de mantenimientos.
- Gestión de documentos de las unidades.
- Reportes en PDF y Excel.
- Gestión de múltiples usuarios.
- Gestión de permisos.
- Historial de cambios.
- Alertas automáticas de vencimientos.
- Panel estadístico avanzado.
- Gestión de fotografías de las unidades.

---

# Observaciones

Este documento define el alcance general del proyecto y servirá como referencia durante todo el desarrollo. Cualquier nueva funcionalidad deberá respetar la arquitectura y las reglas establecidas en la documentación del proyecto.

