<div align="center">

<img src="public/favicon.svg" width="72" alt="">

# MethodLab

**Mira lo que un método de JavaScript hace de verdad.**

Escribe un valor, elige un método y mira el código, el resultado y lo que pasó con el original.

[English](README.md) · **Español**

![React 19](https://img.shields.io/badge/React_19-181B1A?style=flat-square&logo=react&logoColor=E8C547)
![TypeScript](https://img.shields.io/badge/TypeScript-181B1A?style=flat-square&logo=typescript&logoColor=E8C547)
![Vite](https://img.shields.io/badge/Vite-181B1A?style=flat-square&logo=vite&logoColor=E8C547)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-181B1A?style=flat-square&logo=tailwindcss&logoColor=E8C547)

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/images/home-light-es.webp">
  <img src="docs/images/home-dark-es.webp" width="900" alt="Página principal de MethodLab: sort() reordena el array 12, 20, 5, 8, con una línea de cada valor a su nuevo lugar">
</picture>

<br>

</div>

¿`sort()` cambia mi array? ¿Qué devuelve `forEach()`? ¿Cuándo conviene `find()` en vez de `filter()`? MethodLab responde ejecutando el método con un valor que escribes tú y mostrándote todo lo que pasó.

- **87 métodos** de arrays, strings, objetos, números y booleanos, cada uno con su uso, sus trampas y sus alternativas
- **Reproducción paso a paso** de lo que hace un callback con cada elemento
- **22 comparaciones** de métodos que se suelen confundir
- **25 retos** para practicar cómo elegir el método correcto
- **Español e inglés**, tema oscuro y claro, desde teléfonos hasta pantallas grandes

## El laboratorio

Escribe un valor y MethodLab detecta su tipo y muestra sus métodos. Cambia los argumentos, ejecútalo y mira el código, el valor devuelto y si el original cambió.

<div align="center"><img src="docs/images/playground-es.webp" width="900" alt="El laboratorio con reduce(): argumentos, código generado, el resultado 100 y el original sin cambios"></div>

### Paso a paso

`map`, `filter`, `find`, `some`, `every` y `reduce` se pueden reproducir elemento por elemento.

<div align="center"><img src="docs/images/steps-es.gif" width="620" alt="filter() revisa 10, 20, 30 y 40 uno por uno, y conserva 30 y 40"></div>

## Comparar

Ejecuta dos métodos con el mismo valor y mira en qué se diferencian.

<div align="center"><img src="docs/images/compare-es.webp" width="900" alt="map() y forEach() lado a lado: uno devuelve un array nuevo y el otro devuelve undefined"></div>

## Retos

Lee un problema pequeño y elige el método que mejor lo resuelve. Todas las opciones se ejecutan de verdad, así que una respuesta incorrecta muestra lo que habría hecho.

<div align="center"><img src="docs/images/challenges-es.webp" width="900" alt="Un reto resuelto: reduce() es el método correcto para el total de un carrito"></div>

## En cualquier pantalla

<div align="center"><img src="docs/images/phones-es.webp" width="760" alt="MethodLab en un teléfono: página principal, laboratorio y comparación"></div>

## Ejecutarlo en tu ordenador

Necesitas [Node.js](https://nodejs.org) 22.22.2+, 24.15+ o 26+.

```bash
git clone https://github.com/X3rez/method-lab.git
cd method-lab
npm install
npm run dev
```

Después, abre la dirección que aparece en la terminal.

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm test` | Ejecuta todas las pruebas |
| `npm run build` | Comprueba los tipos y compila para producción |

## Seguro y privado

Lo que escribes se lee como un simple valor y **nunca se ejecuta como código**. El código en pantalla siempre coincide con lo que se ejecutó, y las pruebas lo comprueban ejecutando por separado los programas generados.

No hay cuentas ni servidor. Los favoritos, el progreso y los ajustes se quedan en tu navegador.

## Hecho con

React, TypeScript, Vite, Tailwind CSS, GSAP, CodeMirror, Radix UI y Vitest.

Para saber cómo funciona por dentro o agregar un método, lee [Working on MethodLab](docs/development.md) (en inglés).

## Licencia

[MIT](LICENSE)
