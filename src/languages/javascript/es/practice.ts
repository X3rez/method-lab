/** In the same order as `content/comparisons.ts`, by the ids of the pair. */
export const differences: Record<string, string> = {
  'array.map array.forEach': '`map()` reúne en un array nuevo lo que devuelve el callback. `forEach()` lo descarta y devuelve `undefined`.',
  'array.filter array.find': '`filter()` revisa todos los elementos y devuelve todas las coincidencias en un array. `find()` se detiene en la primera coincidencia y devuelve ese mismo elemento.',
  'array.slice array.splice': '`slice()` copia una sección y no toca el original. `splice()` recorta la sección del original. El segundo argumento también es distinto: `slice()` recibe la posición en la que se detiene y `splice()`, cuántos elementos quitar.',
  'array.find array.findIndex': '`find()` te da el elemento. `findIndex()` te da su posición, que necesitas para reemplazarlo o quitarlo.',
  'array.some array.every': '`some()` pregunta si pasa al menos un elemento y se detiene en el primero que pasa. `every()` pregunta si pasan todos y se detiene en el primero que falla.',
  'array.sort array.toSorted': 'Los dos devuelven los elementos ordenados. `sort()` reordena el array original, mientras que `toSorted()` devuelve una copia ordenada.',
  'array.push array.concat': '`push()` agrega al array original y devuelve su nueva longitud. `concat()` devuelve una copia más larga.',
  'array.map array.flatMap': '`map()` pone en el array lo que devuelva el callback, un resultado por elemento. `flatMap()` espera arrays y los une en una sola lista.',
  'array.map array.filter': '`map()` cambia cada elemento y conserva la cantidad. `filter()` deja los elementos como están, pero solo conserva algunos.',
  'array.includes array.indexOf': '`includes()` responde sí o no. `indexOf()` devuelve la posición, o -1 si el valor no está.',
  'array.pop array.shift': '`pop()` quita el último elemento y `shift()`, el primero. Los dos cambian el original y devuelven lo que quitaron.',
  'array.push array.unshift': '`push()` agrega al final y `unshift()`, al principio. Los dos cambian el original y devuelven su nueva longitud.',
  'array.splice array.toSpliced': '`splice()` edita el original y devuelve los elementos quitados. `toSpliced()` no lo toca y devuelve la copia editada.',
  'array.reverse array.toReversed': 'Los dos devuelven los elementos en el orden contrario. `reverse()` cambia el array original, mientras que `toReversed()` devuelve una copia.',
  'string.replace string.replaceAll': 'Si buscas un texto, `replace()` cambia solo la primera coincidencia. `replaceAll()` cambia todas.',
  'string.slice string.substring': '`slice()` cuenta las posiciones negativas desde el final. `substring()` las trata como 0, así que aquí lo copia todo.',
  'string.at string.charAt': '`at()` acepta posiciones negativas, así que -1 es el último carácter. `charAt()` no encuentra nada ahí y devuelve texto vacío.',
  'string.parseInt string.parseFloat': 'Los dos leen el número del principio del texto. `Number.parseInt()` se detiene en el punto decimal y `Number.parseFloat()` conserva los decimales.',
  'object.keys object.entries': '`Object.keys()` lista solo los nombres. `Object.entries()` lista cada nombre junto con su valor.',
  'object.freeze object.seal': '`Object.freeze()` bloquea cualquier cambio. `Object.seal()` impide agregar y quitar propiedades, pero los valores existentes todavía pueden cambiar.',
  'number.floor number.trunc': 'Coinciden con los números positivos. Por debajo de cero, `Math.floor()` baja al entero siguiente, mientras que `Math.trunc()` solo quita los decimales.',
  'number.round number.toFixed': '`Math.round()` devuelve un número entero con el que puedes calcular. `toFixed()` devuelve texto con los decimales que pidas.',
}

export interface ChallengeText {
  title: string
  prompt: string
  why: string
  /** By method id. */
  notes: Record<string, string>
}

export const challengeTexts: Record<string, ChallengeText> = {
  'cart-total': {
    title: 'Total de un carrito',
    prompt: 'Tienes los productos de un carrito de compras. Obtén cuánto cuestan juntos.',
    why: 'Partes de muchos elementos y necesitas un solo valor. `reduce()` lleva un total acumulado de un elemento al siguiente.',
    notes: {
      'array.map': 'Devuelve un resultado por elemento, así que obtienes una lista de precios y todavía tienes que sumarlos.',
      'array.forEach': 'Recorre todos los productos, pero siempre devuelve `undefined`.',
      'array.filter': 'Elige qué productos conservar. Nunca los combina.',
    },
  },
  'in-stock': {
    title: 'Productos disponibles',
    prompt: 'Muestra solo los productos que se pueden comprar ahora mismo.',
    why: 'Quieres menos elementos, sin cambiarlos. `filter()` devuelve un array nuevo con cada elemento que pasa la prueba.',
    notes: {
      'array.find': 'Se detiene en la primera coincidencia, así que pierdes los demás productos.',
      'array.some': 'Solo te dice si hay algún producto disponible.',
      'array.map': 'Siempre devuelve tantos elementos como recibió, así que no deja nada fuera.',
    },
  },
  'user-by-id': {
    title: 'Un usuario por id',
    prompt: 'Conoces el id 2. Obtén ese usuario, listo para leer su nombre.',
    why: 'Los ids son únicos, así que hay una sola coincidencia. `find()` devuelve el propio elemento y deja de buscar.',
    notes: {
      'array.filter': 'Devuelve un array aunque haya una sola coincidencia, así que todavía tendrías que sacar al usuario de ahí.',
      'array.findIndex': 'Devuelve la posición del usuario, no el usuario.',
      'array.includes': 'Compara elementos completos con un valor. No puede buscar un id dentro de cada objeto.',
    },
  },
  'double-prices': {
    title: 'Duplicar todos los precios',
    prompt: 'Haz una lista con cada precio duplicado y conserva la lista anterior.',
    why: 'Cada elemento se convierte en uno nuevo, en el mismo orden. Eso es lo que hace `map()`.',
    notes: {
      'array.forEach': 'Hace el cálculo, pero los resultados se pierden porque devuelve `undefined`.',
      'array.filter': 'Usa el callback solo para decidir qué conservar. No puede cambiar un elemento.',
      'array.fill': 'Escribe el mismo valor en todas las posiciones y cambia la lista anterior.',
    },
  },
  'any-overdrawn': {
    title: '¿Hay alguna cuenta bajo cero?',
    prompt: 'Estos son saldos de cuentas. Averigua si al menos uno es negativo.',
    why: 'La pregunta es de sí o no, y basta con una coincidencia. `some()` devuelve `true` en cuanto encuentra una.',
    notes: {
      'array.every': 'Pregunta si todos los saldos son negativos.',
      'array.find': 'Devuelve el saldo, no un sí o un no. Un saldo de 0 incluso parecería un “no”.',
      'array.filter': 'Devuelve una lista, y hasta una lista vacía cuenta como verdadera en un `if`.',
    },
  },
  'all-adults': {
    title: '¿Puede entrar todo el grupo?',
    prompt: 'Solo entran los grupos en los que todos tienen 18 años o más.',
    why: 'La condición debe cumplirse para todos. `every()` devuelve `false` con la primera persona que no la cumple.',
    notes: {
      'array.some': 'Dice que sí cuando una sola persona tiene la edad.',
      'array.filter': 'Devuelve a los adultos. Todavía tendrías que comparar cuántos hay.',
      'array.includes': 'Busca un valor exacto. No puede probar una condición como “18 o más”.',
    },
  },
  undo: {
    title: 'Deshacer la última acción',
    prompt: 'Saca la última acción del historial y obtenla para poder revertirla.',
    why: '`pop()` hace las dos cosas a la vez: quita el último elemento del array y lo devuelve.',
    notes: {
      'array.at': 'Lee la última acción, pero la deja en el historial.',
      'array.shift': 'Quita el primer elemento, así que desharías la acción más antigua.',
      'array.slice': 'Copia la última acción en un array nuevo. El historial queda igual.',
    },
  },
  'sorted-copy': {
    title: 'Puntuaciones en orden',
    prompt: 'Muestra las puntuaciones de menor a mayor. Otras partes de la app todavía necesitan el orden original.',
    why: '`toSorted()` devuelve una copia ordenada, así que el orden original se conserva.',
    notes: {
      'array.sort': 'El resultado parece correcto, pero también reordena el array original.',
      'array.toReversed': 'Da la vuelta al orden sin comparar nada.',
      'array.filter': 'Puede dejar elementos fuera, pero nunca los mueve.',
    },
  },
  'position-in-line': {
    title: 'Lugar en la cola',
    prompt: 'Encuentra la posición de "Linus" en la cola, contando desde 0.',
    why: 'Conoces el valor exacto y necesitas su posición. `indexOf()` recibe el valor directamente.',
    notes: {
      'array.findIndex': 'Está pensado para condiciones. Con un valor exacto, `indexOf()` dice lo mismo sin un callback.',
      'array.includes': 'Te dice que el nombre está, pero no dónde.',
      'array.at': 'Funciona al revés: das una posición y obtienes el elemento.',
    },
  },
  'flatten-pages': {
    title: 'Una lista con muchas páginas',
    prompt: 'Los resultados llegaron en páginas. Ponlos todos en una sola lista.',
    why: '`flat()` saca los elementos de los arrays interiores y los pone en un array nuevo.',
    notes: {
      'array.join': 'También une, pero el resultado es texto, no un array.',
      'array.concat': 'Agrega más elementos después de los que hay. Las páginas que ya estaban dentro siguen anidadas.',
      'array.toReversed': 'Cambia el orden de las páginas, que siguen anidadas.',
    },
  },
  'readable-list': {
    title: 'Colores en una frase',
    prompt: 'Convierte la lista en texto, con una coma y un espacio entre los colores.',
    why: '`join()` convierte un array en texto y pone el separador solo entre los elementos.',
    notes: {
      'array.concat': 'Une arrays con arrays, y siempre devuelve un array.',
      'array.map': 'Devuelve un array. Los colores seguirían separados.',
      'array.reduce': 'Puede formar un texto, pero tendrías que ocuparte tú de las comas.',
    },
  },
  'people-by-team': {
    title: 'Personas por equipo',
    prompt: 'Organiza a las personas por equipo, de modo que cada nombre de equipo lleve a sus miembros.',
    why: '`Object.groupBy()` devuelve un objeto con un array por grupo, y encuentra los grupos por sí mismo.',
    notes: {
      'array.filter': 'Te da un equipo. Tendrías que conocer todos los equipos y repetirlo con cada uno.',
      'array.map': 'Lista el equipo de cada persona, sin agrupar a nadie.',
      'array.find': 'Devuelve solo a la primera persona de un equipo.',
    },
  },
  'missing-day': {
    title: 'El día que falta',
    prompt: 'Alguien olvidó el martes, "Tue". Ponlo en su lugar en este mismo array.',
    why: '`splice()` puede insertar en cualquier posición del array con el que se llama. Con 0 elementos por borrar, no quita nada.',
    notes: {
      'array.push': 'Siempre agrega al final, después del jueves.',
      'array.with': 'Reemplaza un elemento, así que desaparece el miércoles. Además, devuelve una copia en lugar de cambiar este array.',
      'array.toSpliced': 'Inserta en el lugar correcto, pero en una copia. Este array queda igual.',
    },
  },
  'fix-one-score': {
    title: 'Corregir una puntuación',
    prompt: 'La segunda puntuación debería ser 60. Devuelve una lista corregida sin tocar el original.',
    why: '`with()` devuelve una copia con una posición reemplazada.',
    notes: {
      'array.splice': 'Edita el original y devuelve el elemento que quitó.',
      'array.fill': 'Puede sobrescribir esa posición, pero en el array original.',
      'array.map': 'Trata igual a todas las puntuaciones, así que corregir solo una requiere lógica extra.',
    },
  },
  'clean-email': {
    title: 'Limpiar un correo',
    prompt: 'Alguien escribió espacios antes y después de su correo. Quítalos.',
    why: '`trim()` quita los espacios de los dos extremos, sean cuantos sean.',
    notes: {
      'string.trimStart': 'Limpia solo el principio. Los espacios del final se quedan.',
      'string.replace': 'Reemplaza solo el primer espacio que encuentra.',
      'string.slice': 'Corta en posiciones fijas, y no sabes cuántos espacios se escriben.',
    },
  },
  'date-format': {
    title: 'Barras en una fecha',
    prompt: 'Cambia la fecha para que use barras en lugar de guiones.',
    why: 'Hay dos guiones. `replaceAll()` cambia todas las coincidencias.',
    notes: {
      'string.replace': 'Si busca un texto, cambia solo el primer guion.',
      'string.split': 'Corta la fecha en un array. Todavía tendrías que unirla.',
      'string.padEnd': 'Agrega caracteres al final. No cambia los que ya hay.',
    },
  },
  initials: {
    title: 'Principio de una palabra',
    prompt: 'Obtén las primeras cuatro letras de la palabra.',
    why: '`slice()` copia el texto que hay entre dos posiciones y se detiene antes de la segunda.',
    notes: {
      'string.at': 'Devuelve un solo carácter.',
      'string.startsWith': 'Te dice si el texto empieza con algo que ya conoces.',
      'string.split': 'Corta donde aparece un separador, no en una posición.',
    },
  },
  tags: {
    title: 'Una lista de etiquetas',
    prompt: 'Las etiquetas llegaron en un solo texto. Conviértelas en un array.',
    why: '`split()` corta el texto en cada separador y devuelve los pedazos en un array.',
    notes: {
      'string.from': 'Devuelve un array, pero con un elemento por carácter.',
      'string.slice': 'Copia una sección, y el resultado sigue siendo texto.',
      'string.replaceAll': 'Puede cambiar las comas, pero el resultado sigue siendo un solo texto.',
    },
  },
  'order-number': {
    title: 'Número de pedido',
    prompt: 'Los números de pedido siempre tienen tres dígitos. Completa este con ceros.',
    why: '`padStart()` agrega caracteres al principio hasta que el texto tiene la longitud que pides.',
    notes: {
      'string.padEnd': 'Agrega los ceros al final, y así 7 se convierte en 700.',
      'string.repeat': 'Repite el propio texto.',
      'string.replace': 'Funciona con este número, pero “42” también necesitaría otra cantidad de ceros.',
    },
  },
  'is-png': {
    title: '¿Es un PNG?',
    prompt: 'Comprueba si el nombre del archivo tiene la extensión .png.',
    why: 'Una extensión siempre está al final, y ese es el único lugar donde mira `endsWith()`.',
    notes: {
      'string.includes': 'Acierta con este nombre, pero también aceptaría “photo.png.zip”.',
      'string.startsWith': 'Mira el principio del nombre.',
      'string.indexOf': 'Devuelve una posición, no un sí o un no.',
    },
  },
  weight: {
    title: 'Un número con unidad',
    prompt: 'Obtén el peso como número, para poder calcular con él.',
    why: '`Number.parseFloat()` lee el número del principio, conserva sus decimales e ignora el resto.',
    notes: {
      'string.parseInt': 'Se detiene en el punto decimal.',
      'string.slice': 'Parece correcto, pero sigue siendo texto: sumarle 1 daría “42.51”.',
      'string.replace': 'Quita la unidad, pero el resultado sigue siendo texto.',
    },
  },
  'show-settings': {
    title: 'Nombres y valores',
    prompt: 'Quieres mostrar cada ajuste con su valor. Obtén los dos en una lista que puedas recorrer.',
    why: '`Object.entries()` devuelve un par por propiedad, con su nombre y su valor.',
    notes: {
      'object.keys': 'Devuelve solo los nombres.',
      'object.values': 'Devuelve solo los valores, así que ya no sabes a qué ajuste pertenecen.',
      'object.hasOwn': 'Comprueba una sola propiedad, y responde sí o no.',
    },
  },
  'has-discount': {
    title: '¿Tiene descuento?',
    prompt: 'Averigua si el producto tiene una propiedad discount, aunque su valor sea 0.',
    why: '`Object.hasOwn()` comprueba que la propiedad existe. Su valor no importa, así que 0 no es un problema.',
    notes: {
      'object.values': 'Devuelve 20 y 0, sin decir cuál de los dos es el descuento.',
      'object.keys': 'Lista los nombres. Todavía tendrías que buscar en esa lista.',
      'object.entries': 'Devuelve todos los pares, y todavía tendrías que buscar entre ellos.',
    },
  },
  'show-price': {
    title: 'Un precio con centavos',
    prompt: 'Muestra el precio como texto con exactamente dos decimales.',
    why: '`toFixed()` devuelve texto con la cantidad de decimales que pides, y agrega ceros si hace falta.',
    notes: {
      'number.toPrecision': 'Cuenta todos los dígitos, no solo los decimales. Con 119.5 obtendrías “119.5”.',
      'number.round': 'Devuelve el número entero más cercano.',
      'number.toString': 'Convierte a texto, pero nunca agrega el cero que falta.',
    },
  },
  boxes: {
    title: '¿Cuántas cajas?',
    prompt: 'El pedido llena 7.2 cajas. ¿Cuántas cajas necesitas para empacarlo todo?',
    why: 'Lo que no cabe necesita una caja más. `Math.ceil()` siempre redondea hacia arriba.',
    notes: {
      'number.round': 'Va al número entero más cercano, así que parte del pedido se queda fuera.',
      'number.floor': 'Siempre redondea hacia abajo.',
      'number.trunc': 'Quita los decimales y, con ellos, la última caja.',
    },
  },
}
