/**
 * Backend de La Final del Mundial.
 * Asociar este proyecto a la hoja de cálculo y ejecutar setupSpreadsheet una vez.
 */

const CALL_UP_SHEET = 'Convocatoria';
const SUMMARY_SHEET = 'Resumen';
const PURCHASE_MARGIN = 1.10;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_TEXT_LENGTH = 280;

const HEADERS = [
  'Fecha y hora',
  'Código de convocatoria',
  'Dorsal',
  'Nombre del jugador',
  'Quiere hamburguesa',
  'Número de hamburguesas',
  'Tipo de carne',
  'Peso de carne',
  'Punto',
  'Cheddar',
  'Bacon',
  'Cebolla crispy',
  'Lechuga',
  'Tomate',
  'Cebolla caramelizada',
  'Salsa burger',
  'Mayonesa',
  'Kétchup',
  'Mostaza',
  'Barbacoa',
  'Cervezas',
  'Coca-Cola',
  'Coca-Cola Zero',
  'Fanta naranja',
  'Fanta limón',
  'Alergias',
  'Indicaciones',
  'Código anterior',
  'Estado',
  'User agent',
  'Hora de llegada',
];

const ALLOWED_DONENESS = ['rare', 'medium', 'well-done'];
const ALLOWED_CHEESE = ['cheddar', 'none'];
const ALLOWED_INGREDIENTS = [
  'bacon',
  'crispy-onion',
  'lettuce',
  'tomato',
  'caramelized-onion',
];
const ALLOWED_SAUCES = ['burger', 'mayonnaise', 'ketchup', 'mustard', 'barbecue'];
const ALLOWED_DRINKS = ['beer', 'coke', 'coke-zero', 'fanta-orange', 'fanta-lemon'];
const MAX_DRINK_QUANTITY = 12;

function doGet(e) {
  const action = e && e.parameter ? e.parameter.action || 'health' : 'health';
  if (action === 'setup') {
    return jsonResponse({
      success: true,
      service: 'La Final del Mundial',
      status: 'ready',
      action: 'setup',
      message: setupSpreadsheet(),
    });
  }
  return jsonResponse({
    success: true,
    service: 'La Final del Mundial',
    status: 'ready',
    action: action,
  });
}

function doPost(e) {
  try {
    ensureCallUpSheet();
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Petición vacía');
    }
    const data = JSON.parse(e.postData.contents);
    const result = savePlayerOrder(data);
    return jsonResponse(result);
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return jsonResponse({
      success: false,
      message: 'No se ha podido registrar la convocatoria',
    });
  }
}

function ensureCallUpSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(CALL_UP_SHEET);
  if (!sheet || sheet.getLastRow() === 0) {
    setupSpreadsheet();
    return;
  }
  const headerWidth = Math.max(sheet.getLastColumn(), HEADERS.length);
  const currentHeaders = sheet.getRange(1, 1, 1, headerWidth).getValues()[0];
  if (currentHeaders.length < HEADERS.length || currentHeaders[20] !== 'Cervezas') {
    setupSpreadsheet();
  }
}

function normalizeDrinks(value) {
  const source = value && typeof value === 'object' ? value : {};
  const drinks = {};
  ALLOWED_DRINKS.forEach(function (key) {
    if (!(key in source) || source[key] === null || source[key] === '') {
      drinks[key] = 0;
      return;
    }
    const raw = Number(source[key]);
    const max = key === 'beer' ? MAX_DRINK_QUANTITY : 1;
    if (!isFinite(raw) || raw < 0 || raw > max || Math.floor(raw) !== raw) {
      throw new Error('Cantidad de bebida no válida');
    }
    drinks[key] = raw;
  });
  return drinks;
}

function setupSpreadsheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let callUpSheet = spreadsheet.getSheetByName(CALL_UP_SHEET);
  if (!callUpSheet) callUpSheet = spreadsheet.insertSheet(CALL_UP_SHEET);

  if (callUpSheet.getLastRow() === 0) {
    callUpSheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  } else {
    callUpSheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }

  callUpSheet.setFrozenRows(1);
  callUpSheet.getRange(1, 1, 1, HEADERS.length)
    .setBackground('#07111f')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  callUpSheet.autoResizeColumns(1, HEADERS.length);

  let summarySheet = spreadsheet.getSheetByName(SUMMARY_SHEET);
  if (!summarySheet) summarySheet = spreadsheet.insertSheet(SUMMARY_SHEET);
  updateSummary();

  return 'Hojas Convocatoria y Resumen preparadas correctamente.';
}

function clearCallUpData() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let callUpSheet = spreadsheet.getSheetByName(CALL_UP_SHEET);
  if (!callUpSheet) callUpSheet = spreadsheet.insertSheet(CALL_UP_SHEET);

  callUpSheet.clearContents();
  callUpSheet.clearFormats();
  callUpSheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  callUpSheet.setFrozenRows(1);
  callUpSheet.getRange(1, 1, 1, HEADERS.length)
    .setBackground('#07111f')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  callUpSheet.autoResizeColumns(1, HEADERS.length);

  let summarySheet = spreadsheet.getSheetByName(SUMMARY_SHEET);
  if (!summarySheet) summarySheet = spreadsheet.insertSheet(SUMMARY_SHEET);
  updateSummary();

  return 'Base de convocatoria vaciada. Cabeceras y resumen reiniciados.';
}

function savePlayerOrder(data) {
  const order = validateAndNormalizeOrder(data);
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    const cache = CacheService.getScriptCache();
    const cacheKey = 'request-' + order.clientRequestId;
    const cached = cache.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = spreadsheet.getSheetByName(CALL_UP_SHEET);
    if (!sheet) throw new Error('Ejecuta setupSpreadsheet antes de recibir pedidos.');

    const orderCode = generateCallUpCode();
    const shirtNumber = Math.floor(Math.random() * 98) + 2;
    const selected = function (collection, value) {
      return collection.indexOf(value) !== -1 ? 'Sí' : 'No';
    };
    const donenessLabels = {
      rare: 'Poco hecha',
      medium: 'Al punto',
      'well-done': 'Hecha',
    };

    const row = [
      new Date(),
      orderCode,
      shirtNumber,
      safeCell(order.playerName),
      order.wantsBurger ? 'Sí' : 'No',
      order.burgerCount,
      order.wantsBurger ? 'Ternera' : '',
      order.meatWeightGrams,
      order.doneness ? donenessLabels[order.doneness] : '',
      order.cheese === 'cheddar' ? 'Sí' : 'No',
      selected(order.ingredients, 'bacon'),
      selected(order.ingredients, 'crispy-onion'),
      selected(order.ingredients, 'lettuce'),
      selected(order.ingredients, 'tomato'),
      selected(order.ingredients, 'caramelized-onion'),
      selected(order.sauces, 'burger'),
      selected(order.sauces, 'mayonnaise'),
      selected(order.sauces, 'ketchup'),
      selected(order.sauces, 'mustard'),
      selected(order.sauces, 'barbecue'),
      order.drinks.beer,
      order.drinks.coke,
      order.drinks['coke-zero'],
      order.drinks['fanta-orange'],
      order.drinks['fanta-lemon'],
      safeCell(order.allergies),
      safeCell(order.notes),
      safeCell(order.previousOrderCode || ''),
      order.previousOrderCode ? 'MODIFICACIÓN' : 'CONFIRMADO',
      safeCell(order.userAgent),
      safeCell(order.arrivalTime),
    ];

    sheet.appendRow(row);
    updateSummary();

    const result = {
      success: true,
      orderCode: orderCode,
      shirtNumber: shirtNumber,
      message: 'Convocatoria confirmada',
    };
    cache.put(cacheKey, JSON.stringify(result), 21600);
    return result;
  } finally {
    lock.releaseLock();
  }
}

function generateCallUpCode() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getSheetByName(CALL_UP_SHEET);
  if (!sheet) throw new Error('No existe la hoja Convocatoria.');

  const existing = sheet.getLastRow() > 1
    ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getDisplayValues().flat()
    : [];
  const used = {};
  existing.forEach(function (code) { used[code] = true; });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    let suffix = '';
    for (let index = 0; index < 5; index += 1) {
      suffix += CODE_ALPHABET.charAt(Math.floor(Math.random() * CODE_ALPHABET.length));
    }
    const candidate = 'ESP-' + suffix;
    if (!used[candidate]) return candidate;
  }
  throw new Error('No se ha podido generar un código único.');
}

function updateSummary() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const source = spreadsheet.getSheetByName(CALL_UP_SHEET);
  let summary = spreadsheet.getSheetByName(SUMMARY_SHEET);
  if (!summary) summary = spreadsheet.insertSheet(SUMMARY_SHEET);

  const allRows = source && source.getLastRow() > 1
    ? source.getRange(2, 1, source.getLastRow() - 1, HEADERS.length).getValues()
    : [];
  const supersededCodes = {};
  allRows.forEach(function (row) {
    const previousCode = String(row[27] || '').trim();
    if (previousCode) supersededCodes[previousCode] = true;
  });
  // Las modificaciones conservan el histórico, pero el resumen solo cuenta la versión vigente.
  const rows = allRows.filter(function (row) {
    return !supersededCodes[String(row[1] || '').trim()];
  });

  const countYes = function (columnIndex) {
    return rows.filter(function (row) { return row[columnIndex] === 'Sí'; }).length;
  };
  const sumColumn = function (columnIndex) {
    return rows.reduce(function (total, row) {
      const value = Number(row[columnIndex]);
      return total + (isNaN(value) ? 0 : value);
    }, 0);
  };
  const wantsBurger = countYes(4);
  const withoutBurger = rows.length - wantsBurger;
  const meatGrams = wantsBurger * 190;
  const withAllergies = rows.filter(function (row) { return String(row[25] || '').trim() !== ''; }).length;
  const withNotes = rows.filter(function (row) { return String(row[26] || '').trim() !== ''; }).length;
  const donenessCount = function (label) {
    return rows.filter(function (row) { return row[8] === label; }).length;
  };
  const statusCount = function (label) {
    return rows.filter(function (row) { return String(row[28] || '').trim() === label; }).length;
  };
  const arrivalMap = {};
  rows.forEach(function (row) {
    const time = String(row[30] || '').trim();
    if (time) arrivalMap[time] = (arrivalMap[time] || 0) + 1;
  });
  const arrivalKeys = Object.keys(arrivalMap).sort();
  const purchase = function (value) { return Math.ceil(value * PURCHASE_MARGIN); };
  const beerTotal = sumColumn(20);
  const cokeTotal = sumColumn(21);
  const cokeZeroTotal = sumColumn(22);
  const fantaOrangeTotal = sumColumn(23);
  const fantaLemonTotal = sumColumn(24);

  const metrics = [
    ['Métrica', 'Total', 'Compra estimada (margen ' + Math.round((PURCHASE_MARGIN - 1) * 100) + '%)'],
    ['Total de jugadores registrados', rows.length, ''],
    ['Jugadores que quieren burger', wantsBurger, ''],
    ['Jugadores sin burger', withoutBurger, ''],
    ['Total de hamburguesas', wantsBurger, purchase(wantsBurger)],
    ['Total de panes', wantsBurger, purchase(wantsBurger)],
    ['Total de carne en gramos', meatGrams, purchase(meatGrams)],
    ['Total de carne en kilogramos', meatGrams / 1000, Math.ceil(meatGrams * PURCHASE_MARGIN) / 1000],
    ['Hamburguesas poco hechas', donenessCount('Poco hecha'), ''],
    ['Hamburguesas al punto', donenessCount('Al punto'), ''],
    ['Hamburguesas hechas', donenessCount('Hecha'), ''],
    ['Cheddar', countYes(9), purchase(countYes(9))],
    ['Bacon', countYes(10), purchase(countYes(10))],
    ['Cebolla crispy', countYes(11), purchase(countYes(11))],
    ['Lechuga', countYes(12), purchase(countYes(12))],
    ['Tomate', countYes(13), purchase(countYes(13))],
    ['Cebolla caramelizada', countYes(14), purchase(countYes(14))],
    ['Salsa burger', countYes(15), purchase(countYes(15))],
    ['Mayonesa', countYes(16), purchase(countYes(16))],
    ['Kétchup', countYes(17), purchase(countYes(17))],
    ['Mostaza', countYes(18), purchase(countYes(18))],
    ['Barbacoa', countYes(19), purchase(countYes(19))],
    ['Cervezas', beerTotal, purchase(beerTotal)],
    ['Coca-Cola', cokeTotal, purchase(cokeTotal)],
    ['Coca-Cola Zero', cokeZeroTotal, purchase(cokeZeroTotal)],
    ['Fanta naranja', fantaOrangeTotal, purchase(fantaOrangeTotal)],
    ['Fanta limón', fantaLemonTotal, purchase(fantaLemonTotal)],
    ['Alergias registradas', withAllergies, ''],
    ['Indicaciones especiales', withNotes, ''],
    ['Convocatorias confirmadas', statusCount('CONFIRMADO'), ''],
    ['Modificaciones vigentes', statusCount('MODIFICACIÓN'), ''],
  ];

  if (arrivalKeys.length) {
    metrics.push(['Llegadas por hora', '', '']);
    arrivalKeys.forEach(function (key) {
      metrics.push([key + ' h', arrivalMap[key], '']);
    });
  }

  summary.getBandings().forEach(function (banding) { banding.remove(); });
  summary.clearContents().clearFormats();
  summary.getRange(1, 1, metrics.length, 3).setValues(metrics);
  summary.setFrozenRows(1);
  summary.getRange(1, 1, 1, 3)
    .setBackground('#07111f')
    .setFontColor('#ffffff')
    .setFontWeight('bold');
  summary.getRange(2, 1, metrics.length - 1, 3).applyRowBanding();
  summary.autoResizeColumns(1, 3);
}

function validateAndNormalizeOrder(data) {
  if (!data || typeof data !== 'object') throw new Error('Datos no válidos');
  if (typeof data.clientRequestId !== 'string' || data.clientRequestId.length < 12 || data.clientRequestId.length > 80) {
    throw new Error('Identificador de envío no válido');
  }
  if (typeof data.playerName !== 'string') throw new Error('Nombre no válido');
  const playerName = cleanText(data.playerName, 50);
  if (!playerName) throw new Error('El nombre es obligatorio');
  if (typeof data.wantsBurger !== 'boolean') throw new Error('Disponibilidad no válida');

  validateEnumOrNull(data.doneness, ALLOWED_DONENESS, 'Punto no válido');
  validateEnumOrNull(data.cheese, ALLOWED_CHEESE, 'Queso no válido');
  validateArray(data.ingredients, ALLOWED_INGREDIENTS, 'Ingrediente no válido');
  validateArray(data.sauces, ALLOWED_SAUCES, 'Salsa no válida');
  const drinks = normalizeDrinks(data.drinks);

  if (data.wantsBurger && ALLOWED_DONENESS.indexOf(data.doneness) === -1) {
    throw new Error('El punto es obligatorio');
  }
  if (data.wantsBurger && ALLOWED_CHEESE.indexOf(data.cheese) === -1) {
    throw new Error('La elección de queso es obligatoria');
  }
  if (data.previousOrderCode && !/^ESP-[A-HJ-NP-Z2-9]{5}$/.test(String(data.previousOrderCode))) {
    throw new Error('Código anterior no válido');
  }

  return {
    clientRequestId: cleanText(data.clientRequestId, 80),
    playerName: playerName,
    arrivalTime: cleanText(data.arrivalTime || '', 10),
    wantsBurger: data.wantsBurger,
    // Estos tres campos se calculan siempre aquí; se ignora cualquier valor recibido.
    burgerCount: data.wantsBurger ? 1 : 0,
    meatType: 'beef',
    meatWeightGrams: data.wantsBurger ? 190 : 0,
    doneness: data.wantsBurger ? data.doneness : null,
    cheese: data.wantsBurger ? data.cheese : null,
    ingredients: data.wantsBurger ? unique(data.ingredients) : [],
    sauces: data.wantsBurger ? unique(data.sauces) : [],
    drinks: drinks,
    allergies: cleanText(data.allergies || '', MAX_TEXT_LENGTH),
    notes: cleanText(data.notes || '', MAX_TEXT_LENGTH),
    previousOrderCode: cleanText(data.previousOrderCode || '', 20),
    userAgent: cleanText(data.userAgent || '', 300),
  };
}

function validateEnumOrNull(value, allowed, message) {
  if (value !== null && typeof value !== 'undefined' && allowed.indexOf(value) === -1) {
    throw new Error(message);
  }
}

function validateArray(value, allowed, message) {
  if (!Array.isArray(value)) throw new Error(message);
  value.forEach(function (item) {
    if (allowed.indexOf(item) === -1) throw new Error(message);
  });
}

function unique(items) {
  return items.filter(function (item, index) { return items.indexOf(item) === index; });
}

function cleanText(value, maxLength) {
  return String(value)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function safeCell(value) {
  const text = String(value || '');
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
