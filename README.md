# ParkControl

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.6.

## Development server

Inicia el backend local de ProyectoParking en el puerto 8084. Después, ejecuta:

```bash
npm start
```

Abre `http://localhost:4200/`. El servidor de Angular envía las peticiones de `/api/v1` al backend mediante `proxy.conf.json`. En producción, sirve la API bajo ese mismo prefijo en el origen del frontend.

Entra en `/login` con una cuenta de Spring Boot. El menú muestra las pantallas del rol de esa cuenta. Para activar una cuenta de abonado, un administrador genera el código desde `/abonados`; el titular lo usa en `/registro` junto con el correo de su ficha.

La sesión se guarda en `sessionStorage` de la pestaña y se elimina al cerrar sesión, al caducar o si la API rechaza el token. Angular controla la navegación y Spring Boot valida el rol y la propiedad de los tickets.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
