'use strict';

const russian = {
  "Play": "Игра",
  "Stats": "Статистика",
  "Settings": "Настройки",
  "Language": "Язык",
  "Navigation": "Навигация",
  "Aisle Relay, go to game": "Aisle Relay, перейти к игре",
  "Operator": "Оператор",
  "Shift time": "Время смены",
  "Tasks": "Задания",
  "Shift progress": "Прогресс смены",
  "Experience": "Опыт",
  "Warehouse map": "Карта склада",
  "Choose a map": "Выбрать карту",
  "How to play": "Как играть",
  "Warehouse map. Use WASD, the arrow keys, or tap a destination to move.": "Карта склада. Используйте WASD, стрелки или нажмите на точку назначения.",
  "You": "Вы",
  "Target": "Цель",
  "Move": "Движение",
  "Click to move": "Нажмите на карту",
  "Interact": "Действие",
  "Handheld Scanner": "Терминал ТСД",
  "Work mode": "Режим работы",
  "Stocking": "Размещение",
  "Picking": "Подбор",
  "Shift log": "Журнал смены",
  "Close": "Закрыть",
  "Mute": "Выключить звук",
  "Unmute": "Включить звук",
  "Central Depot": "Центральный склад",
  "North Depot": "Северный склад",
  "Transit Hub": "Транзитный узел",
  "Wide aisles, with receiving on the left and the conveyor on the right.": "Широкие проходы. Приёмка слева, конвейер справа.",
  "Two long rack aisles. Pick up your cart in the east and ship in the west.": "Два длинных прохода. Тележка на востоке, отгрузка на западе.",
  "A center aisle connects the bays. The conveyor is by the far doors.": "Блоки соединены центральным проходом. Конвейер у дальних ворот.",
  "Wireless Headphones": "Беспроводные наушники",
  "Insulated Mug": "Термокружка",
  "Desk Lamp": "Настольная лампа",
  "Hardcover Book": "Книга в твёрдом переплёте",
  "Gaming Mouse": "Игровая мышь",
  "Lunch Box": "Ланчбокс",
  "Power Bank": "Пауэрбанк",
  "Planner": "Ежедневник",
  "Pencil Set": "Набор карандашей",
  "Wired Headphones": "Проводные наушники",
  "Travel Mug": "Дорожная кружка",
  "Office Mouse": "Офисная мышь",
  "Dotted Notebook": "Блокнот в точку",
  "USB-C Cable": "Кабель USB-C",
  "Sports Bottle": "Спортивная бутылка",
  "Oven Mitt Set": "Набор прихваток",
  "Instant Camera": "Камера моментальной печати",
  "Screwdriver Set": "Набор отвёрток",
  "Folding Umbrella": "Складной зонт",
  "Portable Speaker": "Портативная колонка",
  "Bento Container": "Контейнер для обеда",
  "Electrical Tape": "Изолента",
  "Sketchbook": "Альбом для эскизов",
  "Camp Canteen": "Походная фляга",
  "Ruler Set": "Набор линеек",
  "Your shift has started. A cart with three items is waiting at Receiving.": "Смена началась. Тележка с тремя товарами ждёт на приёмке.",
  "Shift complete": "Смена завершена",
  "The shelves are stocked and three boxes are on their way to Sorting.": "Товары на полках, а три коробки отправлены на сортировку.",
  "Shift results": "Итоги смены",
  "Tasks completed": "Выполнено заданий",
  "All orders shipped": "Все заказы отправлены",
  "Shift ": "Смена ",
  "Stock the shelves": "Разместите товары",
  "Pick up the cart": "Заберите тележку",
  "Take the cart to the shelf shown on the scanner. Choose the requested item from the cart.": "Подойдите с тележкой к полке, указанной на ТСД. Выберите нужный товар.",
  "Pick up the cart at Receiving and deliver its three items to the right shelves.": "Заберите тележку на приёмке и развезите три товара по полкам.",
  "Shelf code": "Код полки",
  "Pickup location": "Место выдачи",
  "RECEIVING": "ПРИЁМКА",
  "Stock cart": "Тележка с товарами",
  "CART #": "ТЕЛЕЖКА № ",
  "Open cart": "Открыть тележку",
  "Pick up cart": "Забрать тележку",
  "Pick an item": "Подберите товар",
  "Go to the shelf and match the item name and SKU on the scanner.": "Подойдите к полке и найдите товар по названию и коду на ТСД.",
  "Browse shelf": "Осмотреть полку",
  "Ship the box": "Отправьте коробку",
  "Seal the box": "Закройте коробку",
  "Take the sealed box to the conveyor and send it to Sorting.": "Отнесите закрытую коробку к конвейеру и отправьте её на сортировку.",
  "Both items are packed. Seal the box for shipping.": "Оба товара в коробке. Закройте её перед отправкой.",
  "Drop-off location": "Место отгрузки",
  "Order picked": "Заказ собран",
  "CONVEYOR": "КОНВЕЙЕР",
  "2 OF 2": "2 ИЗ 2",
  "Box #": "Коробка № ",
  "SEALED": "ЗАКРЫТА",
  "READY TO SEAL": "ГОТОВА К УПАКОВКЕ",
  "Send to Sorting": "Отправить на сортировку",
  "Seal box": "Закрыть коробку",
  "Moving…": "Идём к цели…",
  "Route to target": "Проложить маршрут",
  "En route": "В пути",
  "Go to target": "К цели",
  "Target · ": "Цель · ",
  "Follow the highlighted route.": "Следуйте по маршруту на карте.",
  "Get to the target first.": "Сначала подойдите к цели.",
  "You’re at the target.": "Вы у цели.",
  "CART CONTENTS": "ГРУЗ В ТЕЛЕЖКЕ",
  "BOX #": "КОРОБКА № ",
  " of 3 left": " из 3 осталось",
  " of 2 picked": " из 2 собрано",
  "SHIPPING": "ОТГРУЗКА",
  "3 of 3": "3 из 3",
  "All boxes dispatched to Sorting": "Все коробки отправлены на сортировку",
  "Item ": "Позиция ",
  "picking": "подбор",
  "pending": "ожидает",
  "SHIFT ": "СМЕНА ",
  " · COMPLETE": " · ЗАВЕРШЕНА",
  " of 3 tasks complete": " из 3 заданий выполнено",
  "SHIFT RESULTS": "ИТОГИ СМЕНЫ",
  "STOCKING · CART ": "РАЗМЕЩЕНИЕ · ТЕЛЕЖКА ",
  "PICKING · ORDER #": "ПОДБОР · ЗАКАЗ № ",
  "That part of the shift is complete.": "Эта часть смены завершена.",
  "Scanner switched to stocking.": "ТСД переключён на размещение.",
  "Scanner switched to picking.": "ТСД переключён на подбор.",
  "Shift complete. All six tasks are done.": "Смена завершена. Все шесть заданий выполнены.",
  "New jobs assigned for picking.": "Назначены задания на подбор.",
  "New jobs assigned for stocking.": "Назначены задания на размещение.",
  "Box #{order} sealed. Head to the conveyor.": "Коробка № {order} закрыта. Идите к конвейеру.",
  "Box sealed": "Коробка закрыта",
  "Cart collected. Three items. First shelf: {cell}.": "Тележка получена. В ней три товара. Первая полка — {cell}.",
  "Cart collected": "Тележка получена",
  "Box #{order} sent to Sorting": "Коробка № {order} отправлена на сортировку",
  "No route found. Try an open aisle.": "Маршрут не найден. Попробуйте пройти через свободный проход.",
  "Shelf ": "Полка ",
  "Cart at shelf ": "Тележка у полки ",
  "SCANNER REQUEST": "ЗАДАНИЕ НА ТСД",
  "Select the item with this SKU to pack it.": "Выберите товар с нужным кодом, чтобы положить его в коробку.",
  "Select the matching item to stock on shelf ": "Выберите нужный товар для полки ",
  "SKU {actual} doesn’t match. Look for {expected}.": "Код {actual} не совпадает. Ищите {expected}.",
  "Scan mismatch: {actual} instead of {expected}.": "Ошибка сканирования: {actual} вместо {expected}.",
  "{item} packed · {count} / 2": "{item} в коробке · {count} / 2",
  "{item} stocked on shelf {cell}": "{item} на полке {cell}",
  "Each map has its own saved shift. You can come back to your cart or box later.": "На каждой карте своя смена. К оставленной тележке или коробке можно вернуться.",
  "CURRENT MAP": "ТЕКУЩАЯ КАРТА",
  "RESUME SHIFT": "ПРОДОЛЖИТЬ СМЕНУ",
  "START SHIFT": "НАЧАТЬ СМЕНУ",
  "Shift complete!": "Смена завершена!",
  "Shift stats": "Статистика смены",
  " · Shift ": " · Смена ",
  "Items stocked": "Размещено товаров",
  "Boxes dispatched": "Коробок отправлено",
  "Scan accuracy": "Точность сканирования",
  "Best shift · ": "Лучшая смена · ",
  "Start a new shift": "Начать новую смену",
  "Back to the floor": "Вернуться на склад",
  "Start shift": "Начать смену",
  "Pick up the cart at Receiving. Follow the shelf code on the scanner and stock the matching item.": "Заберите тележку на приёмке. Найдите полку по коду на ТСД и разместите нужный товар.",
  "Pick two items by matching their SKUs, seal the box, and send it down the conveyor to Sorting.": "Подберите два товара по их кодам, закройте коробку и отправьте её по конвейеру на сортировку.",
  "On desktop, hold WASD or the arrow keys to move and press E to interact. On mobile, tap the map to walk and use the button beneath it to interact. The action button can also route you to your target.": "На ПК удерживайте WASD или стрелки для ходьбы и нажимайте E для действия. На телефоне нажимайте на карту для ходьбы и на кнопку под картой для действия. Эта кнопка также прокладывает маршрут.",
  "Your shift starts at Receiving. Stock the shelves, scan the right items, and send three orders to Sorting.": "Смена начинается на приёмке. Разместите товары на полках, соберите нужные позиции и отправьте три заказа на сортировку.",
  "WASD, arrow keys, or click the map.": "WASD, стрелки или нажатие на карту.",
  "Press E or click the scanner button.": "Нажмите E или кнопку ТСД.",
  "Tap a spot on the map.": "Нажмите на точку на карте.",
  "Use the button beneath the map.": "Используйте кнопку под картой.",
  "Cart": "Тележка",
  "Conveyor": "Конвейер",
  "SORTING · ": "СОРТИРОВКА · ",
  "Language settings": "Настройки языка",
};

let gameLanguage = 'en';
try { if (localStorage.getItem('aisle-relay-language') === 'ru') gameLanguage = 'ru'; } catch {}

function translate(key, values = {}) {
  const message = gameLanguage === 'ru' && Object.hasOwn(russian, key) ? russian[key] : key;
  return message.replace(/\{(\w+)\}/g, (placeholder, name) => {
    if (!Object.hasOwn(values, name)) return placeholder;
    const value = values[name];
    return typeof value === 'string' && gameLanguage === 'ru' && Object.hasOwn(russian, value) ? russian[value] : value;
  });
}

function setGameLanguage(language) {
  gameLanguage = language === 'ru' ? 'ru' : 'en';
  try { localStorage.setItem('aisle-relay-language', gameLanguage); } catch {}
}

function translatePage() {
  document.documentElement.lang = gameLanguage;
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = translate(node.dataset.text);
  for (const node of document.querySelectorAll('[data-label]')) node.setAttribute('aria-label', translate(node.dataset.label));
  for (const node of document.querySelectorAll('[data-title]')) node.title = translate(node.dataset.title);
}

// Version 1.0 saved English log entries as text. Keep them readable in both languages.
const oldLogPatterns = [
  [/^Box #(\d+) sealed\. Head to the conveyor\.$/, 'Box #{order} sealed. Head to the conveyor.', ['order']],
  [/^Cart collected\. Three items\. First shelf: (\S+)\.$/, 'Cart collected. Three items. First shelf: {cell}.', ['cell']],
  [/^Box #(\d+) sent to Sorting$/, 'Box #{order} sent to Sorting', ['order']],
  [/^Scan mismatch: (.+) instead of (.+)\.$/, 'Scan mismatch: {actual} instead of {expected}.', ['actual','expected']],
  [/^(.+) packed · (\d+) \/ 2$/, '{item} packed · {count} / 2', ['item','count']],
  [/^(.+) stocked on shelf (\S+)$/, '{item} stocked on shelf {cell}', ['item','cell']],
];

function translateOldLog(message) {
  if (typeof message !== 'string') return '';
  if (gameLanguage === 'en') return message;
  const suffix = message.match(/ · \+\d+ XP$/)?.[0] || '';
  const text = suffix ? message.slice(0, -suffix.length) : message;
  for (const [pattern, key, fields] of oldLogPatterns) {
    const match = text.match(pattern);
    if (match) return translate(key, Object.fromEntries(fields.map((field, i) => [field, match[i+1]]))) + suffix;
  }
  return translate(text) + suffix;
}
