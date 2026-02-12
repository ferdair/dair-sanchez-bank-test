# Banco - Financial Products Management App

Esta es una aplicación moderna desarrollada en **Angular 21** para la gestión de productos financieros.

---

## 📋 Requerimientos del Proyecto

### Funcionales
1. **Listado**: Tabla dinámica con búsqueda reactiva y paginación configurable (5, 10, 20 registros).
2. **Registro/Edición**: Formulario con validaciones asíncronas (verificación de ID único) y cálculo automático de fechas.
3. **Eliminación**: Flujo seguro con modal de confirmación y feedback mediante notificaciones toast.

### Validaciones de Formulario
- **ID**: 3-10 caracteres, validación asíncrona contra el servidor.
- **Nombre**: 5-100 caracteres.
- **Descripción**: 10-200 caracteres.
- **Fecha de Liberación**: Debe ser igual o posterior a la fecha actual.
- **Fecha de Revisión**: Se calcula automáticamente como 1 año exacto después de la fecha de liberación.

---

## 🛠️ Instrucciones de Ejecución

### Requisitos Previos
- **Node.js**: Versión 18 o superior recomendada.
- **Backend API**: La aplicación espera que la API esté corriendo en `http://localhost:3002`. Asegúrate de tener el servidor de backend activo antes de iniciar.

### Servidor de Desarrollo
Para iniciar la aplicación localmente:
```bash
npm install
npm start
```
La aplicación estará disponible en `http://localhost:4200`.

### Construcción para Producción
Para compilar los artefactos de producción:
```bash
npm run build
```

---

## 🧪 Pruebas Unitarias

El proyecto utiliza **Jest** como motor de pruebas, configurado para Angular.

### Ejecutar Pruebas
```bash
npm test
```

### Modo Observación (Watch)
```bash
npm run test:watch
```

### Reporte de Cobertura
Para generar un reporte detallado de cobertura (mínimo requerido 70%):
```bash
npm run test:coverage
```
El reporte se generará en la carpeta `/coverage/lcov-report/index.html`.

---

## 🏗️ Estructura del Proyecto
- `src/app/core`: Servicios globales, interceptores y modelos de dominio.
- `src/app/shared`: Componentes reutilizables (Modals, Skeletons, Toasts) y servicios compartidos.
- `src/app/features`: Módulos de funcionalidades principales (Product List, Product Form).
- `src/environments`: Configuración de URLs de API por entorno.
