# Toc Toc

<img src="../src/img/icon-192x192.png" alt="Toc Toc" width="96">

[English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md)

![JavaScript vanilla](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Graphics SVG](https://img.shields.io/badge/Graphics-SVG-FFB13B?logo=svg&logoColor=black)
[![Check](https://github.com/d9911/dverifalko/actions/workflows/check.yml/badge.svg)](https://github.com/d9911/dverifalko/actions/workflows/check.yml)

**¿Cómo se ve tu puerta desde la calle y desde la habitación?** Créala, llama y mira quién abre. 🚪

![Llaman a la puerta, se abre y la casa cambia de colores](demo.gif)

## Funciones

- Muestra los dos lados de la puerta a la vez; en la habitación la manija está en espejo.
- Cambia el color de la hoja, del marco y de la manija, el tamaño de 50 × 100 a 300 × 300 cm y el lado de apertura.
- Dibuja todos los accesorios: segunda cerradura, juego de manijas, mirilla, timbre y bisagras.
- Calcula el precio al instante y muestra sus partes. Los precios son de práctica.
- Guarda toda la puerta en el enlace, para compartirla o añadirla a marcadores.
- Prepara un mensaje para Telegram, copia la descripción y la imprime. Nada se envía sin ti: el sitio no tiene servidor ni claves.
- Se abre al llamar o tocar el timbre. Puede abrir un gato, un ganso o un fantasma.
- Tiene día y noche, tres idiomas, versión para teléfono y control con teclado.

## Capturas

| Día | Noche | Teléfono |
| --- | --- | --- |
| ![Día](day.png) | ![Noche](night.png) | <img src="phone.png" alt="Teléfono" width="200"> |

## Precio

`5000 + (ancho + 2 × 30 + 10 + 2 × 20) + (alto + 20 + 2 × 30) × 1,2 + accesorios`, redondeado al rublo. La puerta estándar de 60 × 200 cm: 5000 + 170 + 336 = 5506 ₽. Las reglas están en [door.js](../src/features/configurator/domain/door.js).

## Ejecutar en local

Es un sitio estático con módulos ES, por eso necesita un servidor HTTP. Con Node.js 22 o posterior:

```bash
npm run dev     # Wrangler con las cabeceras de producción
npm run check   # sintaxis y referencias a archivos
npm test        # pruebas del precio y del enlace
```

Sin Node.js, ejecuta `python3 -m http.server 8000` y abre [http://localhost:8000](http://localhost:8000).

## Estructura

```text
src/
  app/                      punto de entrada que conecta las funciones, estilos globales
  features/configurator/    opciones, precio y enlace de la puerta: domain → ui
  features/door-scene/      dibujo de la calle y la habitación, habitantes, colores de las casas
  features/order/           precio por partes, Telegram, copia, impresión
  features/knock/           sonidos de llamada y timbre
  features/language/        traducciones: ruso, inglés, español
  features/theme/           día y noche
  features/design-prompt/   descripción del diseño
  shared/                   memoria del navegador
  fonts/                    fuentes (SIL OFL 1.1)
  img/                      iconos
```

Las funciones no se importan entre sí; las conecta `src/app/main.js`. `docs/archive/` guarda la primera versión de 2023 y no se publica.

## Autor

Denis Gutsuliak ([d9911.org](https://d9911.org/)), 2023–2026.

## Licencia

Código: [Apache License 2.0](../LICENSE). Fuentes: SIL Open Font License 1.1, textos en [src/fonts](../src/fonts).
