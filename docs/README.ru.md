# Тук-тук

<img src="../src/img/icon-192x192.png" alt="Тук-тук" width="96">

[English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md)

![JavaScript vanilla](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Graphics SVG](https://img.shields.io/badge/Graphics-SVG-FFB13B?logo=svg&logoColor=black)
[![Check](https://github.com/d9911/dverifalko/actions/workflows/check.yml/badge.svg)](https://github.com/d9911/dverifalko/actions/workflows/check.yml)
[![Release](https://img.shields.io/github/v/release/d9911/dverifalko)](https://github.com/d9911/dverifalko/releases)

**Как ваша дверь выглядит с улицы и из комнаты?** Соберите её, постучите и узнайте, кто откроет. 🚪

![В дверь стучат, она открывается, а дом меняет цвета](demo.gif)

## Что умеет

- Показывает сразу обе стороны двери; в комнате ручка стоит зеркально.
- Даёт три вида полотна: панели, доски и стекло.
- Меняет цвет полотна, рамы и ручки, размер от 50 × 100 до 300 × 300 см и сторону открывания.
- Рисует все аксессуары: второй замок, набор ручек, глазок, звонок и петли.
- Сразу считает цену и показывает, из чего она сложилась. Цены учебные.
- Хранит всю дверь в ссылке: ею можно поделиться или сохранить в закладках.
- Делает **PDF** прямо в браузере: дверь с обеих сторон, все параметры, итог, дилерская цена и ссылка обратно на дверь.
- Передаёт PDF в Telegram или другое приложение, если браузер умеет делиться файлами; отправляет ссылку, копирует описание и печатает его везде. Без вас ничего не отправляется: у сайта нет сервера и ключей.
- Помнит до 12 дверей в этом браузере, любую можно открыть снова.
- Открывается после стука или звонка. За дверью живут шестеро, познакомьтесь со всеми.
- Есть день и ночь, три языка, версия для телефона и управление с клавиатуры.

## Скриншоты

| День | Ночь |
| --- | --- |
| ![День](day.png) | ![Ночь](night.png) |

| Телефон | PDF |
| --- | --- |
| <img src="phone.png" alt="Телефон" width="260"> | <img src="pdf.png" alt="PDF" width="400"> |

У каждого цвета двери своя улица и своя комната:

![Шесть дверей с обеих сторон](houses.png)

## Цена

`5000 + (ширина + 2 × 30 + 10 + 2 × 20) + (высота + 20 + 2 × 30) × 1,2 + вид полотна + аксессуары`, округление до рубля. Доски добавляют 1200 ₽, стекло 2500 ₽. Дилерская цена в PDF равна 85% итога. Обычная дверь 60 × 200 см: 5000 + 170 + 336 = 5506 ₽. Правила лежат в [door.js](../src/features/configurator/domain/door.js).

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
  features/guests/          жильцы, с которыми вы знакомы
  features/order/           цена по частям, кнопки PDF, Telegram, копирование, печать
  features/pdf/             страница PDF и сам файл
  features/saved/           сохранённые двери
  features/knock/           звуки стука и звонка
  features/language/        переводы: русский, английский, испанский
  features/theme/           день и ночь
  features/design-prompt/   описание дизайна
  shared/                   память браузера
  fonts/                    шрифты (SIL OFL 1.1)
  img/                      иконки
```

Функции не импортируют друг друга, их соединяет `src/app/main.js`. В `docs/archive/` лежит первая версия 2023 года, она не публикуется.

## Публикация

- **Cloudflare**: основной адрес, [doors.d9911.org](https://doors.d9911.org/). Настройки и адрес записаны в `wrangler.jsonc`, список публикуемых файлов в `.assetsignore`. Сборки нет, команда публикации `npx wrangler deploy`.
- **GitHub Pages**: второй адрес, по желанию. Выберите *Settings → Pages → Source → GitHub Actions*, и `pages.yml` будет публиковать каждый push.
- **Релизы** появляются сами: тег вида `v1.0.0` запускает проверки и публикует описание из [CHANGELOG.md](CHANGELOG.md) вместе с архивом сайта.

## Автор

Denis Gutsuliak ([d9911.org](https://d9911.org/)), 2023–2026.

## Лицензия

Код: [Apache License 2.0](../LICENSE). Шрифты: SIL Open Font License 1.1, тексты в [src/fonts](../src/fonts).
