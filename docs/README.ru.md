# Тук-тук

<img src="../src/img/icon-192x192.png" alt="Тук-тук" width="96">

[English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md)

![JavaScript vanilla](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Graphics SVG](https://img.shields.io/badge/Graphics-SVG-FFB13B?logo=svg&logoColor=black)
[![Check](https://github.com/d9911/dverifalko/actions/workflows/check.yml/badge.svg)](https://github.com/d9911/dverifalko/actions/workflows/check.yml)

**Как ваша дверь выглядит с улицы и из комнаты?** Соберите её, постучите и узнайте, кто откроет. 🚪

![В дверь стучат, она открывается, а дом меняет цвета](demo.gif)

## Что умеет

- Показывает сразу обе стороны двери; в комнате ручка стоит зеркально.
- Меняет цвет полотна, рамы и ручки, размер от 50 × 100 до 300 × 300 см и сторону открывания.
- Рисует все аксессуары: второй замок, набор ручек, глазок, звонок и петли.
- Сразу считает цену и показывает, из чего она сложилась. Цены учебные.
- Хранит всю дверь в ссылке: ею можно поделиться или сохранить в закладках.
- Готовит сообщение для Telegram, копирует описание и печатает его. Без вас ничего не отправляется: у сайта нет сервера и ключей.
- Открывается после стука или звонка. Открыть могут кот, гусь или привидение.
- Есть день и ночь, три языка, версия для телефона и управление с клавиатуры.

## Скриншоты

| День | Ночь | Телефон |
| --- | --- | --- |
| ![День](day.png) | ![Ночь](night.png) | <img src="phone.png" alt="Телефон" width="200"> |

## Цена

`5000 + (ширина + 2 × 30 + 10 + 2 × 20) + (высота + 20 + 2 × 30) × 1,2 + аксессуары`, округление до рубля. Обычная дверь 60 × 200 см: 5000 + 170 + 336 = 5506 ₽. Правила лежат в [door.js](../src/features/configurator/domain/door.js).

## Запуск у себя

Это статический сайт на ES-модулях, ему нужен HTTP-сервер. С Node.js 22 или новее:

```bash
npm run dev     # Wrangler с рабочими заголовками
npm run check   # синтаксис и ссылки на файлы
npm test        # тесты цены и ссылки
```

Без Node.js запустите `python3 -m http.server 8000` и откройте [http://localhost:8000](http://localhost:8000).

## Структура

```text
src/
  app/                      точка входа, которая соединяет функции, общие стили
  features/configurator/    варианты, цена и ссылка двери: domain → ui
  features/door-scene/      рисунок улицы и комнаты, жильцы, цвета домов
  features/order/           цена по частям, Telegram, копирование, печать
  features/knock/           звуки стука и звонка
  features/language/        переводы: русский, английский, испанский
  features/theme/           день и ночь
  features/design-prompt/   описание дизайна
  shared/                   память браузера
  fonts/                    шрифты (SIL OFL 1.1)
  img/                      иконки
```

Функции не импортируют друг друга, их соединяет `src/app/main.js`. В `docs/archive/` лежит первая версия 2023 года, она не публикуется.

## Автор

Denis Gutsuliak ([d9911.org](https://d9911.org/)), 2023–2026.

## Лицензия

Код: [Apache License 2.0](../LICENSE). Шрифты: SIL Open Font License 1.1, тексты в [src/fonts](../src/fonts).
