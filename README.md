# ParkControl

Frontend Angular del aparcamiento SafaReyes. Permite consultar la disponibilidad y la tarifa vigente, operar la barrera y el cajero, gestionar el aparcamiento y consultar las estancias de un abonado.

## Arranque local

1. Prepara PostgreSQL y el backend ProyectoParking. En una base vacía, aplica `sql/parking.sql` del backend y configura `DB_URL`, `DB_USER`, `DB_PASSWORD`, `DB_SCHEMA` y `JWT_SECRETO`. Spring Boot debe escuchar en el puerto `8084`.
2. Usa Node 24.15 o posterior de la serie 24. Instala las dependencias con `npm ci`.
3. Ejecuta `npm start` y abre `http://localhost:4200/`. El proxy de desarrollo reenvía `/api/v1` al backend local.
4. En producción, sirve la API bajo el prefijo `/api/v1` del mismo origen que el frontend.

## Acceso por rol

### Cuentas de demostración

Estas cuentas están preparadas en la base de datos local para la entrega de clase. Úsalas únicamente en el entorno de demostración.

| Rol | Correo electrónico | Contraseña |
| --- | --- | --- |
| Administrador | `admin@example.com` | `ParkingLuna27!` |
| Operador | `operador@example.com` | `ParkingTurno27!` |
| Abonado | `abonado@example.com` | `ParkingAbono27!` |

El abonado de demostración ya tiene una ficha vinculada y puede iniciar sesión directamente. Una base iniciada desde cero requiere crear las cuentas.

### Vistas disponibles

| Rol | Vistas principales |
| --- | --- |
| Público | Inicio, disponibilidad, tarifa vigente, login y activación de cuenta. |
| Abonado | Mis estancias, con listado y detalle de los tickets de la cuenta. |
| Operador | Barrera de entrada, mapa de plazas, tickets y cajero con promociones y refresco cada 15 segundos. |
| Administrador | Operación, alta de plazas, tarifas y abonados, códigos de activación e informes. |

Para activar una cuenta de abonado, el administrador genera el código desde `/abonados`. El titular usa el código y el correo de su ficha en `/registro`.

La sesión se guarda en `sessionStorage` y se elimina al cerrar sesión, al caducar o si la API devuelve un `401` al validar el token. Angular controla la navegación y Spring Boot valida el rol y la propiedad de los tickets.

## Compilación y pruebas

```bash
npm run build
npm test -- --watch=false
```

Vitest usa respuestas HTTP de prueba con `HttpTestingController`. Las pantallas de la aplicación usan la API real de Spring Boot.

## Contrato de la API

ParkControl usa los 16 flujos de negocio de la ficha de DWES. El catálogo, los importes, los descuentos y los cobros se resuelven en Spring Boot. El cliente valida los formularios y muestra la respuesta del servidor.

- Los tickets se filtran y paginan en el servidor. `GET /api/v1/plazas` devuelve un array completo, que Angular filtra, ordena y pagina para el mapa.
- El backend actual usa `GET /api/v1/tickets/importe?matricula=…` y `POST /api/v1/tickets/pago`. La ficha de DWES muestra `GET /api/v1/tickets/{matricula}/importe` y `POST /api/v1/tickets/pagar`.
- El contrato de ParkControl ofrece `GET`, `POST` y `PATCH`. La edición implementada cambia el estado de una plaza con `PATCH`.
- El canje de códigos de cine está pendiente en Spring Boot y el cajero avisa de que no está disponible. Las promociones manuales usan el catálogo propio de ParkControl.

Los listados comparten un paginador Angular. `src/bootstrap.css` contiene las reglas precompiladas de paginación y etiquetas de Bootstrap 5.3.8, con su licencia MIT. Los estilos de ParkControl aplican la paleta de la aplicación.
