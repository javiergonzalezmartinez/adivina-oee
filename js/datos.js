/* Contenido de «Adivina el OEE»: escenarios escritos a mano, personajes y textos.
   Todos ficticios. Los resultados de planta vienen de los modelos de line-sim
   (github.com/javiergonzalezmartinez/line-sim), con datos inventados.
   Lo que se puede calcular (cuello, capacidad, OEE, Little…) lo resuelve motor.js:
   aquí solo van los números de partida y el texto.

   En las opciones escritas a mano, `porque` es lo que se le dice a quien la elige. */
const Datos = (() => {
  'use strict';

  /* Quién te cuenta el problema. `ok` y `mal` son lo que sueltan cuando respondes. */
  const GENTE = {
    paqui:   { nombre: 'Paqui', cargo: 'Encargada de turno',
      ok: ['Eso es. Apúntalo en la pizarra.', 'Ya era hora de que alguien mirase los números.', 'Contigo sí me voy tranquila a casa.'],
      mal: ['No, hijo, no. Mira la cuenta.', 'Eso mismo dijo el del turno de noche.', 'Repásalo con calma, que la línea no se va.'] },
    julian:  { nombre: 'Julián', cargo: 'Mantenimiento',
      ok: ['Exacto. Y sin gastar un tornillo.', 'Pues sí. Dame la llave del doce.', 'Bien visto. Eso suena a rodamiento.'],
      mal: ['Eso no lo arregla ni la cinta americana.', 'Has apretado el tornillo que no era.', 'Uy. Eso va a volver a pararse.'] },
    vero:    { nombre: 'Vero', cargo: 'Calidad',
      ok: ['Conforme. Firmo y sellado.', 'Correcto a la primera, como debe ser.', 'Pasa el control.'],
      mal: ['No conforme. Vuelve a la mesa.', 'Eso lo retengo en cuarentena.', 'Casi, pero casi es un rechazo.'] },
    anselmo: { nombre: 'Don Anselmo', cargo: 'Dirección',
      ok: ['Lo que yo venía diciendo.', 'Estupendo. Hazme una transparencia.', 'Bien. ¿Y eso cuánto cuesta? ¿Nada? Mejor.'],
      mal: ['Hum. Se lo preguntaré a mi cuñado.', 'Eso era lo que yo pensaba. Mala señal.', 'No me cuadra ni a mí.'] },
    nacho:   { nombre: 'Nacho', cargo: 'Comercial',
      ok: ['¡Vendido! Llamo al cliente.', 'Perfecto, pues ya he prometido eso.', 'Qué alegría, por una vez no he mentido.'],
      mal: ['Ay, que ya se lo he prometido al cliente…', 'Pues a ver quién llama ahora.', 'Eso no lo pongo en la oferta.'] },
    merche:  { nombre: 'Merche', cargo: 'Formación',
      ok: ['Muy bien. Punto para ti.', 'Eso es justo lo que hay que llevarse de hoy.', 'Perfecto. Ahora explícaselo a otro.'],
      mal: ['Es el error más habitual del curso.', 'Tranquilidad: aquí se viene a fallar.', 'Buena trampa, ¿eh? Mira por qué.'] }
  };

  const ESCENARIOS = [
    /* ================= DIFICULTAD 1: mirar la línea ================= */
    {
      id: 'cuello-farma', tipo: 'cuello', dificultad: 1, quien: 'paqui',
      planta: 'Farmacéutica ficticia', titulo: 'Compresión a tope',
      enunciado: 'Cuatro estaciones y un solo comprimido. Todos señalan a recubrimiento porque es donde más tarda cada pieza. Yo no lo veo tan claro.',
      linea: [
        { n: 'Pesada', k: 'control', m: 1, min: 3.0 },
        { n: 'Compresión', k: 'prensa', m: 1, min: 4.5 },
        { n: 'Recubrimiento', k: 'tanque', m: 2, min: 7.0 },
        { n: 'Envasado', k: 'envase', m: 1, min: 1.5 }
      ],
      pregunta: '¿Qué estación marca el ritmo de la línea?',
      esperado: 'Compresión',
      moraleja: 'El cuello no es donde más tarda cada pieza: es donde menos piezas por hora salen, contando cuántas máquinas hay.'
    },
    {
      id: 'cuello-bicis', tipo: 'cuello', dificultad: 1, quien: 'julian',
      planta: 'Fábrica de bicis (ficticia)', titulo: 'Cinco puestos y ni así',
      enunciado: 'El montaje final tiene cinco puestos, así que allí nadie mira. En ruedas y embalaje van más justos de máquinas y me piden otra.',
      linea: [
        { n: 'Ruedas', k: 'torno', m: 2, min: 2.2 },
        { n: 'Montaje final', k: 'mesa', m: 5, min: 6.0 },
        { n: 'Prueba', k: 'control', m: 2, min: 1.5 },
        { n: 'Embalaje', k: 'envase', m: 1, min: 1.1 }
      ],
      pregunta: '¿Dónde se atasca la fábrica?',
      esperado: 'Montaje final',
      moraleja: 'Tener muchos puestos no libra de ser el cuello. Cinco puestos a seis minutos sacan menos que uno solo a 1,1.'
    },
    {
      id: 'cap-yogur', tipo: 'capacidad', dificultad: 1, quien: 'nacho',
      planta: 'Yogurtera (ficticia)', titulo: '¿Cuánto yogur sale?',
      enunciado: 'El súper quiere saber cuántas cajas le podemos servir por hora. He sumado lo que hace cada máquina y me sale un número precioso.',
      linea: [
        { n: 'Pasteurizador', k: 'tanque', m: 1, min: 1.6 },
        { n: 'Mezcla', k: 'tanque', m: 1, min: 1.3 },
        { n: 'Llenado', k: 'llenadora', m: 2, min: 3.4 },
        { n: 'Paletizado', k: 'palet', m: 1, min: 1.5 }
      ],
      unidad: 'cajas/h',
      pregunta: '¿Cuántas cajas por hora puede sacar la planta como mucho?',
      esperado: '35,3 cajas/h',
      moraleja: 'Sumar las capacidades de todas las estaciones da un número precioso y falso: la planta no pasa del cuello.'
    },
    {
      id: 'cuello-detergente', tipo: 'cuello', dificultad: 1, quien: 'paqui',
      planta: 'Detergentes (ficticia)', titulo: 'Casi empatados',
      enunciado: 'En la línea de garrafas hay dos estaciones que van casi al mismo ritmo. Es la peor manera de tener un cuello: a simple vista no se ve.',
      linea: [
        { n: 'Dosificación', k: 'control', m: 1, min: 1.2 },
        { n: 'Mezcladores', k: 'tanque', m: 2, min: 3.3 },
        { n: 'Llenado', k: 'llenadora', m: 3, min: 4.7 },
        { n: 'Paletizado', k: 'palet', m: 2, min: 2.3 }
      ],
      nota: 'Mezcladores y llenado se llevan solo un 5 %. Basta una avería en llenado para que el cuello cambie de sitio.',
      pregunta: '¿Cuál manda?',
      esperado: 'Mezcladores',
      moraleja: 'Cuando dos estaciones van casi iguales, arreglar una te da muy poco: enseguida manda la otra.'
    },
    {
      id: 'oee-turno', tipo: 'oee', dificultad: 1, quien: 'paqui',
      planta: 'Envasado ficticio', titulo: 'El turno de ocho horas',
      enunciado: 'Una envasadora, un turno y los números del parte. En el parte pone «ha ido bien». Eso no es un número.',
      turno: 480, averia: 48, cambio: 24, ciclo: 2.0, piezas: 190, rechazadas: 10,
      pregunta: '¿Cuál es el OEE del turno?',
      esperado: '75,0 %',
      moraleja: 'El OEE se multiplica, no se suma: tres factores buenos dan un OEE bastante más bajo que cualquiera de ellos.'
    },
    {
      id: 'oee-rechazos', tipo: 'oee', dificultad: 1, quien: 'vero',
      planta: 'Galletas ficticias', titulo: 'Una de cada diez, a la basura',
      enunciado: 'El horno va fino, pero el control de peso tira una bandeja de cada diez. «Es solo un diez por ciento», me dicen.',
      turno: 480, averia: 20, cambio: 10, ciclo: 1.2, piezas: 340, rechazadas: 34,
      pregunta: '¿Cuál es el OEE?',
      esperado: '76,5 %',
      moraleja: 'Lo que se tira ya ha gastado máquina, gente y material. Un 10 % de rechazo se lleva un 10 % de lo que quedaba.'
    },
    {
      id: 'factor-averias', tipo: 'factor', dificultad: 1, quien: 'julian',
      planta: 'Mecanizado ficticio', titulo: 'La máquina que se para',
      enunciado: 'Quieren comprar otro centro de mecanizado porque este «no da más». Yo digo que miren el parte antes de firmar nada.',
      turno: 480, averia: 96, cambio: 24, ciclo: 1.5, piezas: 216, rechazadas: 6,
      pregunta: '¿Qué factor del OEE se lleva la peor parte?',
      esperado: 'Disponibilidad',
      moraleja: 'Antes de comprar una máquina, mira cuánto tiempo está parada la que ya tienes.'
    },
    {
      id: 'cap-plastico', tipo: 'capacidad', dificultad: 1, quien: 'nacho',
      planta: 'Plásticos ficticios', titulo: 'El techo de la nave',
      enunciado: 'He prometido una entrega gorda. Ahora, así como quien no quiere la cosa, vengo a preguntar hasta dónde se puede llegar.',
      linea: [
        { n: 'Extrusión', k: 'horno', m: 2, min: 0.8 },
        { n: 'Inyección', k: 'prensa', m: 4, min: 2.4 },
        { n: 'Montaje', k: 'mesa', m: 3, min: 3.0 },
        { n: 'Etiquetado', k: 'envase', m: 1, min: 0.9 }
      ],
      pregunta: '¿Cuántas piezas por hora puede prometer, como mucho?',
      esperado: '60,0 piezas/h',
      moraleja: 'La planta entera vale lo que su estación más lenta. Lo demás es capacidad que se queda mirando.'
    },
    {
      id: 'oee-definicion', tipo: 'mito', dificultad: 1, quien: 'merche',
      planta: 'Aula de formación', titulo: 'Qué mide el OEE',
      enunciado: 'Primer día de curso. Dibujo tres cajas en la pizarra: disponibilidad, rendimiento y calidad. Y pregunto cómo se juntan.',
      pista: 'Prueba con tres factores al 50 %. ¿Qué te parece razonable que salga?',
      pregunta: '¿Cómo se junta el OEE a partir de sus tres factores?',
      opciones: [
        { t: 'Se multiplican los tres', ok: true },
        { t: 'Se suman los tres', porque: 'Con 85 %, 93 % y 95 % sumarías 273 %, que no significa nada.' },
        { t: 'Se hace la media de los tres', porque: 'La media esconde el desastre: con 100 %, 100 % y 0 % daría 67 %, y no ha salido ni una pieza buena.' },
        { t: 'Se coge el peor de los tres', porque: 'El peor manda mucho, pero los otros dos también restan.' }
      ],
      cuenta: 'OEE = disponibilidad × rendimiento × calidad. Con 85 %, 93 % y 95 % sale 0,85 × 0,93 × 0,95 = 75,1 %.\n\nDisponibilidad: tiempo en marcha entre tiempo que debería estarlo. Rendimiento: lo que hace frente a lo que podría a su ritmo ideal. Calidad: lo bueno entre todo lo hecho.',
      moraleja: 'Cada factor muerde de lo que dejó el anterior. Por eso se multiplican.'
    },

    /* ================= DIFICULTAD 2: decidir ================= */
    {
      id: 'mejora-prensa', tipo: 'mejora', dificultad: 2, quien: 'anselmo',
      planta: 'Automoción (ficticia)', titulo: 'La prensa y el troquel',
      enunciado: 'Tengo una sola prensa para cuatro piezas que van rotando, y el presupuesto a cero. Quiero menos plazo. ¿Qué hago?',
      escena: { k: ['palet', 'prensa', 'robot', 'envase'], atasco: 1 },
      datos: [
        { k: 'Plazo medio', v: '2,6 días' }, { k: 'Prensas', v: '1' },
        { k: 'Cambio de troquel', v: '45 min' }, { k: 'Lotes con cambio', v: '75 %' }
      ],
      pista: 'Tres de cada cuatro lotes pagan 45 minutos de cambio. ¿Hay forma de que lo paguen menos lotes?',
      pregunta: '¿Por dónde empezarías?',
      opciones: [
        { t: 'Agrupar en la cola los lotes de la misma pieza', ok: true },
        { t: 'Comprar una segunda prensa', porque: 'Funciona: recorta unos 0,9 días. Pero agrupar recorta lo mismo y sale gratis.' },
        { t: 'Lanzar más lotes para que la prensa no pare', porque: 'La prensa ya es el cuello. Más lotes delante solo es más cola y más plazo.' },
        { t: 'Pedir a los robots de soldadura que corran más', porque: 'Los robots esperan a la prensa. Correr más es esperar más.' }
      ],
      cuenta: 'En el modelo de automoción de line-sim, una segunda prensa, reducir a la mitad el cambio de troquel y agrupar la misma pieza recortan cada uno unos 0,9 de los 2,6 días de plazo.\n\nDe las tres, solo ordenar la cola no cuesta dinero.',
      moraleja: 'Antes de comprar, ordena la cola.'
    },
    {
      id: 'mejora-tanque', tipo: 'mejora', dificultad: 2, quien: 'paqui',
      planta: 'Yogurtera (ficticia)', titulo: 'Siete horas que no se aceleran',
      enunciado: 'La fermentación dura siete horas y no hay manera de meterle prisa. Tengo tres tanques, y la llenadora esperando con los brazos cruzados.',
      escena: { k: ['tanque', 'tanque', 'llenadora', 'palet'], atasco: 1 },
      datos: [
        { k: 'Plazo medio', v: '3,8 días' }, { k: 'Fermentación', v: '7 h' },
        { k: 'Tanques', v: '3' }, { k: 'Llenadoras', v: '2' }
      ],
      pista: 'Mira quién espera a quién. El que espera no es el cuello.',
      pregunta: '¿Qué recorta el plazo de verdad?',
      opciones: [
        { t: 'Un cuarto tanque de fermentación', ok: true },
        { t: 'Una tercera llenadora', porque: 'Las dos que hay ya esperan. Una tercera esperaría con ellas.' },
        { t: 'Un segundo pasteurizador', porque: 'Llegaría antes la leche… a la cola de los tanques.' },
        { t: 'Llenadoras más rápidas', porque: 'Tardarían menos en quedarse sin nada que llenar.' }
      ],
      cuenta: 'En el modelo de alimentación de line-sim, un cuarto tanque recorta unos 0,4 de los 3,8 días. Una tercera llenadora no cambia nada que se note.',
      moraleja: 'Si un proceso no se puede acelerar, la salida es hacer más a la vez: otro tanque, no más prisa.'
    },
    {
      id: 'mejora-lavado', tipo: 'mejora', dificultad: 2, quien: 'julian',
      planta: 'Detergentes (ficticia)', titulo: 'Enjuagar entre productos',
      enunciado: 'Cuatro productos, y el llenado se pasa media vida enjuagando entre uno y otro. Ahora dicen que el problema son los mezcladores, que siempre están llenos.',
      escena: { k: ['control', 'tanque', 'llenadora', 'palet'], atasco: 2 },
      datos: [
        { k: 'Plazo medio', v: '3,3 días' }, { k: 'Productos', v: '4' },
        { k: 'Líneas de llenado', v: '3' }, { k: 'Mezcladores', v: '2' }
      ],
      pista: 'Un mezclador lleno puede estar trabajando… o puede no tener dónde vaciar.',
      pregunta: '¿Qué harías primero?',
      opciones: [
        { t: 'Reducir a la mitad el cambio en el llenado', ok: true },
        { t: 'Comprar un tercer mezclador', porque: 'Recorta 0,1 días. Los mezcladores no van lentos: no tienen dónde vaciar.' },
        { t: 'Poner un segundo paletizador', porque: 'El paletizado va detrás del atasco. Le falta producto, no máquina.' },
        { t: 'Un turno extra de dosificación', porque: 'Más materia prima lista para… esperar al llenado.' }
      ],
      cuenta: 'En el modelo de line-sim, reducir a la mitad el cambio de llenado o poner una cuarta línea recortan unos 0,75 de los 3,3 días. Un tercer mezclador, unos 0,1.',
      moraleja: 'El recurso que parece ocupado puede estar simplemente bloqueado.'
    },
    {
      id: 'mejora-manos', tipo: 'mejora', dificultad: 2, quien: 'julian',
      planta: 'Bicis (ficticia)', titulo: 'Bancos de sobra',
      enunciado: 'La misma cuadrilla va saltando entre cuatro tipos de banco. Y me piden otro banco, cuando la máquina más cargada de toda la fábrica está al 23 %.',
      escena: { k: ['torno', 'mesa', 'control', 'envase'], atasco: 1 },
      datos: [
        { k: 'Plazo medio', v: '3,3 días' }, { k: 'Máquina más cargada', v: '23 %' },
        { k: 'Bancos', v: 'de sobra' }, { k: 'Cuadrilla', v: 'la justa' }
      ],
      pista: 'Si ninguna máquina llega ni a la cuarta parte de su carga, ¿qué falta?',
      pregunta: '¿Qué mejora más el plazo?',
      opciones: [
        { t: 'Una persona más en cada turno', ok: true },
        { t: 'Otro banco de montaje', porque: 'Recorta 0,2 días. Un banco sin nadie delante no monta bicis.' },
        { t: 'Otra estación de prueba', porque: 'Está casi siempre libre. Otra también lo estaría.' },
        { t: 'Un segundo puesto de embalaje', porque: 'Al embalaje le faltan bicis terminadas, no sitio.' }
      ],
      cuenta: 'En el modelo de line-sim, una persona más por turno recorta 1,0 de los 3,3 días. Reducir a la mitad el cambio de modelo, 0,6. Otro banco, 0,2.',
      moraleja: 'Si la máquina más ocupada está al 23 %, el cuello no es una máquina.'
    },
    {
      id: 'mejora-laboratorio', tipo: 'mejora', dificultad: 2, quien: 'vero',
      planta: 'Farmacéutica ficticia', titulo: 'Laboratorio de ocho a cinco',
      enunciado: 'Los lotes no esperan a las máquinas. Nos esperan a nosotras: a que el laboratorio saque la muestra y a que alguien firme el registro. Y cerramos a las cinco.',
      escena: { k: ['prensa', 'envase', 'lab', 'palet'], atasco: 2 },
      datos: [
        { k: 'Cuarentena', v: 'espera muestra' }, { k: 'Revisión', v: 'espera firma' },
        { k: 'Laboratorio', v: 'de 8 a 17' }, { k: 'Máquinas', v: 'van sobradas' }
      ],
      pista: 'La planta trabaja de noche. ¿Quién no?',
      pregunta: '¿Qué recorta el plazo de un lote?',
      opciones: [
        { t: 'Abrir laboratorio y firmas día y noche', ok: true },
        { t: 'Otra máquina de comprimir', porque: 'Las máquinas van sobradas. Harías cola más deprisa.' },
        { t: 'Un almacén de cuarentena más grande', porque: 'Más sitio para esperar no es esperar menos.' },
        { t: 'Una envasadora más rápida', porque: 'El lote llegaría antes a la puerta cerrada del laboratorio.' }
      ],
      cuenta: 'En el modelo farmacéutico de line-sim, con el laboratorio y las firmas abiertos día y noche el plazo baja un tercio.',
      moraleja: 'El cuello también puede ser un horario de oficina.'
    },
    {
      id: 'mejora-smed', tipo: 'mejora', dificultad: 2, quien: 'julian',
      planta: 'Envasado ficticio', titulo: 'Cuarenta minutos de cambio',
      enunciado: 'He cronometrado un cambio de formato. Con la máquina ya parada, vamos a por el molde, buscamos la llave, montamos y ajustamos. Todos los días igual.',
      escena: { k: ['llenadora', 'envase', 'palet'], atasco: 0 },
      datos: [
        { k: 'Ir a por el molde', v: '14 min' }, { k: 'Buscar la llave', v: '11 min' },
        { k: 'Montar', v: '9 min' }, { k: 'Ajustar', v: '6 min' }
      ],
      pista: '¿Qué parte de esos cuarenta minutos necesita de verdad que la máquina esté parada?',
      pregunta: '¿Qué ataca más minutos sin gastar?',
      opciones: [
        { t: 'Dejar molde y llaves preparados antes de parar', ok: true },
        { t: 'Montar el molde más deprisa', porque: 'Aunque lo hicieras en la mitad, ganas 4,5 minutos. Y con prisas.' },
        { t: 'Automatizar el ajuste', porque: 'Cuesta dinero y como mucho ataca 6 de los 40 minutos.' },
        { t: 'Hacer menos cambios al mes', porque: 'Menos cambios son lotes más grandes, más almacén y más plazo.' }
      ],
      cuenta: 'Ir a por el molde y buscar la llave suman 25 de los 40 minutos y se pueden hacer con la máquina todavía en marcha.\n\n40 − 25 = 15 minutos de parada. Es la primera idea del método SMED: separar lo que exige parar de lo que no.',
      moraleja: 'Lo que se puede preparar con la máquina en marcha no debería pararla.'
    },
    {
      id: 'mejora-pareto', tipo: 'mejora', dificultad: 2, quien: 'julian',
      planta: 'Conservas ficticias', titulo: 'La avería que todos recuerdan',
      enunciado: 'El motor se quemó el martes y todavía se habla de ello en el bar. De los atascos de tapas no se queja nadie, porque se quitan con la mano.',
      escena: { k: ['horno', 'llenadora', 'envase', 'palet'], atasco: 1 },
      datos: [
        { k: 'Motor quemado', v: '1 × 90 min' }, { k: 'Atasco de tapas', v: '85 × 2 min' },
        { k: 'Fallo de sensor', v: '6 × 10 min' }, { k: 'Falta de botes', v: '3 × 15 min' }
      ],
      pista: 'Multiplica las veces por los minutos antes de fiarte de la memoria.',
      pregunta: '¿Qué atacas primero esta semana?',
      opciones: [
        { t: 'El atasco de tapas', ok: true },
        { t: 'El motor', porque: 'Fueron 90 minutos y una sola vez. Se recuerda más de lo que cuesta.' },
        { t: 'El sensor', porque: 'Son 60 minutos en total, bastante menos que las tapas.' },
        { t: 'La falta de botes', porque: 'Son 45 minutos: la que menos pesa de las cuatro.' }
      ],
      cuenta: 'Tapas: 85 × 2 = 170 min. Motor: 90 min. Sensor: 6 × 10 = 60 min. Botes: 3 × 15 = 45 min.\n\nLas tapas se llevan 170 de los 365 minutos perdidos, casi la mitad.',
      moraleja: 'Las paradas pequeñas no se recuerdan, pero se suman.'
    },
    {
      id: 'mejora-control', tipo: 'mejora', dificultad: 2, quien: 'vero',
      planta: 'Cerámica ficticia', titulo: 'Dónde pongo el control',
      enunciado: 'El horno es el cuello y no hay discusión. Un 8 % de las piezas ya llega agrietada del secado. Solo puedo poner un punto de control.',
      escena: { k: ['prensa', 'mesa', 'horno', 'envase'], atasco: 2 },
      datos: [
        { k: 'Cuello', v: 'horno' }, { k: 'Grietas de secado', v: '8 %' },
        { k: 'Puntos de control', v: 'solo 1' }, { k: 'Salen del horno', v: '50 piezas/h' }
      ],
      pista: 'Cada pieza rota que entra en el cuello ocupa el sitio de una buena.',
      pregunta: '¿Dónde lo pones?',
      opciones: [
        { t: 'Justo antes del horno', ok: true },
        { t: 'Justo después del horno', porque: 'Para entonces ya has gastado cuello en cocer piezas rotas.' },
        { t: 'Al final, antes de embalar', porque: 'Al cliente no le llegaría ninguna rota, pero el horno seguiría cociendo grietas.' },
        { t: 'En la entrada de la arcilla', porque: 'Las grietas salen en el secado. Ahí todavía no hay nada que ver.' }
      ],
      cuenta: 'De 50 piezas por hora en el horno, el 8 % (4 piezas) entra ya rota. Si las apartas antes y tienes piezas buenas para ocupar su sitio, el horno pasa de 46 a 50 piezas útiles por hora.\n\nCasi un 9 % más de producto sin tocar el horno.',
      moraleja: 'No gastes el cuello en piezas que ya están mal.'
    },
    {
      id: 'mejora-palanca', tipo: 'mejora', dificultad: 2, quien: 'anselmo',
      planta: 'Envasado ficticio', titulo: 'Dos proyectos, un presupuesto',
      enunciado: 'Calidad me pide dinero para llegar al 100 %. Mantenimiento, para subir diez puntos la disponibilidad. Hay para uno.',
      datos: [
        { k: 'Disponibilidad', v: '60 %' }, { k: 'Rendimiento', v: '90 %' },
        { k: 'Calidad', v: '95 %' }, { k: 'Presupuesto', v: 'para uno' }
      ],
      pista: 'Como se multiplica, lo que cuenta es cuánto crece cada factor en proporción: 70 ÷ 60 frente a 100 ÷ 95.',
      pregunta: '¿Qué sube más el OEE?',
      opciones: [
        { t: 'Disponibilidad del 60 al 70 %', ok: true },
        { t: 'Calidad del 95 al 100 %', porque: 'La perfección en calidad te da 54,0 %. Diez puntos de disponibilidad, 59,9 %.' },
        { t: 'Los dos igual', porque: 'Uno crece un 17 % y el otro un 5 %. No es lo mismo.' },
        { t: 'Ninguno si no mejora el rendimiento', porque: 'Cada factor multiplica por su cuenta: mejorar cualquiera sube el OEE.' }
      ],
      cuenta: 'Hoy: 0,60 × 0,90 × 0,95 = 51,3 %.\nCon calidad perfecta: 0,60 × 0,90 × 1 = 54,0 %.\nCon disponibilidad al 70 %: 0,70 × 0,90 × 0,95 = 59,9 %.',
      moraleja: 'El factor más bajo es el que más recorrido tiene. Empieza por ahí.'
    },
    {
      id: 'little-plazo', tipo: 'little', dificultad: 2, quien: 'nacho',
      planta: 'Logística ficticia', titulo: 'Treinta lotes dentro',
      enunciado: 'Un cliente quiere saber cuánto tarda un pedido. No hay sistema que lo diga, pero tengo dos números fiables: lo que entra y lo que hay dentro.',
      entran: 12, dentro: 30,
      pregunta: '¿Cuánto tarda un lote de media en salir?',
      esperado: '2,5 días',
      moraleja: 'Contar lo que hay dentro y lo que sale al día te da el plazo medio. Sin sistema ni cronómetro.'
    },
    {
      id: 'mito-buffer', tipo: 'mito', dificultad: 2, quien: 'anselmo',
      planta: 'Aula de formación', titulo: 'Más sitio para esperar',
      enunciado: 'Hay atasco delante de una estación. Yo pondría una mesa más grande y punto. La línea no tiene averías y los tiempos son siempre iguales.',
      datos: [{ k: 'Averías', v: 'ninguna' }, { k: 'Tiempos', v: 'siempre iguales' }],
      pista: 'Si el cuello saca treinta a la hora y no le falta trabajo, ¿qué cambia para él?',
      pregunta: '¿Qué consigues con más sitio delante del cuello?',
      opciones: [
        { t: 'Más piezas esperando y la misma producción', ok: true },
        { t: 'Sube la producción de la línea', porque: 'Al cuello ya no le faltaba trabajo. Va al mismo ritmo con más cola.' },
        { t: 'Baja el plazo de entrega', porque: 'Al revés: más piezas dentro al mismo ritmo es más plazo.' },
        { t: 'El cuello cambia de sitio', porque: 'La estación lenta sigue siendo la misma. Solo tiene más público.' }
      ],
      cuenta: 'Sin averías ni altibajos, al cuello nunca le falta trabajo. Una mesa más grande solo guarda más piezas a medias.\n\nCuando hay averías es distinto: unas piezas de reserva delante del cuello evitan que se pare si falla la estación anterior. Eso sí rescata producción.',
      moraleja: 'El sitio de espera protege al cuello de los sustos. No lo hace más rápido.'
    },
    {
      id: 'factor-ritmo', tipo: 'factor', dificultad: 2, quien: 'paqui',
      planta: 'Envasado ficticio', titulo: 'Siempre en marcha, siempre justa',
      enunciado: 'Esta máquina no se para nunca: doce minutos en todo el turno. Y aun así, al acabar, faltan piezas. Alguien la ha bajado de velocidad y no lo cuenta.',
      turno: 480, averia: 12, cambio: 0, ciclo: 1.0, piezas: 400, rechazadas: 4,
      pregunta: '¿Qué factor se lleva la peor parte?',
      esperado: 'Rendimiento',
      moraleja: 'Si está en marcha y faltan piezas, busca microparadas y velocidad reducida: el rendimiento.'
    },

    /* ================= DIFICULTAD 3: lo que engaña ================= */
    {
      id: 'trampa-bobinas', tipo: 'mito', dificultad: 3, quien: 'anselmo',
      planta: 'Automoción (ficticia)', titulo: 'El desorden ayudaba',
      enunciado: 'Las bobinas esperan medio día en el almacén antes de la prensa. Si esa espera baja a la mitad, bajará el plazo. Lo ve cualquiera.',
      escena: { k: ['palet', 'prensa', 'robot', 'envase'], atasco: 1 },
      datos: [
        { k: 'Plazo medio', v: '2,6 días' }, { k: 'Referencias', v: '4 en rotación' },
        { k: 'Lotes con cambio', v: '75 %' }, { k: 'Espera en almacén', v: 'medio día' }
      ],
      pista: 'Mientras esperan, los lotes se desordenan. A veces caen juntos dos iguales. ¿Qué se ahorra la prensa?',
      pregunta: '¿Qué pasa si reduces la espera a la mitad?',
      opciones: [
        { t: 'Empeora: el plazo sube', ok: true },
        { t: 'Mejora: menos espera, menos plazo', porque: 'Es lo que diría cualquiera. El modelo dice lo contrario, y tiene un motivo.' },
        { t: 'No cambia nada', porque: 'Cambia, y a peor: la prensa hace más cambios de troquel.' },
        { t: 'Mejora solo si hay más prensas', porque: 'Con esta única prensa ya cambia, y para mal.' }
      ],
      cuenta: 'En el modelo de automoción de line-sim, con la espera a la mitad los lotes llegan a la prensa en rotación más estricta y los que pillan cambio de troquel pasan del 75 % al 84 %. El plazo sube unos 0,8 días.\n\nLa prensa vivía del desorden: de vez en cuando caían seguidos dos lotes iguales. Agruparlos lo consigue a propósito, y gratis.',
      moraleja: 'Un cambio que parece obvio puede empeorar el sistema. Por eso se simula antes de tocar.'
    },
    {
      id: 'cuello-paradas', tipo: 'cuello-efectivo', dificultad: 3, quien: 'julian',
      planta: 'Metálicas ficticias', titulo: 'El papel y el taller',
      enunciado: 'En la oficina tienen una hoja con los tiempos y dicen que la más lenta es pintura. Que bajen un día y vean cuánto se para el corte.',
      linea: [
        { n: 'Corte', k: 'torno', m: 1, min: 1.6, parada: 0.30 },
        { n: 'Soldadura', k: 'robot', m: 2, min: 2.4, parada: 0 },
        { n: 'Pintura', k: 'cabina', m: 1, min: 1.7, parada: 0.05 },
        { n: 'Embalaje', k: 'envase', m: 1, min: 1.4, parada: 0 }
      ],
      pregunta: 'Contando las paradas, ¿dónde está el cuello?',
      esperado: 'Corte',
      moraleja: 'El cuello no es solo el tiempo por pieza: también cuenta el rato que la máquina pasa parada.'
    },
    {
      id: 'oee-cambio', tipo: 'oee', dificultad: 3, quien: 'anselmo',
      planta: 'Cosméticos ficticios', titulo: 'Dos horas de cambio',
      enunciado: 'Ni una avería en todo el turno. Solo hemos parado para limpiar y cambiar de producto, y eso no cuenta, ¿verdad?',
      turno: 480, averia: 0, cambio: 120, ciclo: 1.5, piezas: 200, rechazadas: 8,
      pregunta: '¿Cuál es el OEE del turno?',
      esperado: '60,0 %',
      moraleja: 'El cambio de producto es una pérdida de disponibilidad, no una pausa gratis.'
    },
    {
      id: 'cap-turnos', tipo: 'capacidad', dificultad: 3, quien: 'anselmo',
      planta: 'Piezas ficticias', titulo: 'Dos turnos',
      enunciado: 'La línea ya va a su ritmo máximo y sin paradas. Quiero saber cuánto entregamos al día si trabajamos dos turnos de ocho horas.',
      linea: [
        { n: 'Corte', k: 'torno', m: 2, min: 2.0 },
        { n: 'Plegado', k: 'prensa', m: 1, min: 2.4 },
        { n: 'Montaje', k: 'mesa', m: 2, min: 2.5 },
        { n: 'Etiquetado', k: 'envase', m: 1, min: 1.0 }
      ],
      horas_dia: 16,
      pregunta: '¿Cuántas piezas al día salen con dos turnos?',
      esperado: '400 piezas/día',
      moraleja: 'Los turnos multiplican las horas, no el ritmo: dieciséis horas a 25 piezas por hora.'
    },
    {
      id: 'mito-cuello-muda', tipo: 'mito', dificultad: 3, quien: 'merche',
      planta: 'Aula de formación', titulo: 'Arreglas el cuello y…',
      enunciado: 'Por fin has mejorado la estación que lo limitaba todo. Foto, aplauso y pincho de tortilla. Ahora viene la pregunta incómoda.',
      pista: 'Si quitas al más lento de una fila, ¿la fila se queda sin más lento?',
      pregunta: '¿Qué pasa después de mejorar el cuello?',
      opciones: [
        { t: 'El cuello se muda a otra estación', ok: true },
        { t: 'La línea se queda sin cuello', porque: 'Siempre hay una estación que saca menos que las demás.' },
        { t: 'La línea sube tanto como el cuello', porque: 'Sube solo hasta donde deje la siguiente más lenta.' },
        { t: 'El OEE de todas las máquinas sube', porque: 'Las demás siguen con sus averías y sus rechazos.' }
      ],
      cuenta: 'Al mejorar la estación que manda, pasa a mandar la siguiente más lenta. En line-sim, el detector de cuello cambiante enseña que además puede moverse de una estación a otra dentro de la misma semana.',
      moraleja: 'El cuello se muda. La pregunta se repite.'
    },
    {
      id: 'factor-calidad', tipo: 'factor', dificultad: 3, quien: 'vero',
      planta: 'Vidrio ficticio', titulo: 'La máquina va perfecta',
      enunciado: 'El horno casi no se para y va a su ritmo. Producción está encantada. Yo tengo el contenedor de vidrio roto hasta arriba.',
      turno: 480, averia: 10, cambio: 0, ciclo: 1.0, piezas: 460, rechazadas: 60,
      pregunta: '¿Qué factor se lleva la peor parte?',
      esperado: 'Calidad',
      moraleja: 'Una máquina puede ir perfecta fabricando basura a toda velocidad.'
    },
    {
      id: 'cuello-bloqueo', tipo: 'cuello', dificultad: 3, quien: 'paqui',
      planta: 'Conservas ficticias', titulo: 'La que se para no es la culpable',
      enunciado: 'El envasado se pasa el día parándose porque tiene la salida llena y no puede soltar nada. Todos miran al envasado.',
      linea: [
        { n: 'Cocción', k: 'horno', m: 2, min: 2.6 },
        { n: 'Envasado', k: 'envase', m: 1, min: 1.5 },
        { n: 'Paletizado', k: 'palet', m: 1, min: 2.0 },
        { n: 'Etiquetado', k: 'control', m: 1, min: 0.8 }
      ],
      nota: 'El envasado puede sacar 40, pero detrás solo caben 30. La mesa se llena, se bloquea y acaba en 30 como todos. Es la víctima.',
      pregunta: '¿Dónde está el cuello de verdad?',
      esperado: 'Paletizado',
      moraleja: 'La estación que se para puede ser la víctima. Mira a la de después.'
    },
    {
      id: 'little-dentro', tipo: 'little', dificultad: 3, quien: 'nacho',
      planta: 'Logística ficticia', titulo: 'Bajar el plazo sin comprar',
      enunciado: 'El cliente quiere dos días de plazo. Salen veinte lotes al día y ese ritmo no se puede tocar. Ahora mismo hay sesenta dentro.',
      entran: 20, dentro: 60, objetivo_dias: 2,
      pregunta: '¿Cuántos lotes puede haber dentro como mucho para cumplir?',
      esperado: '40 lotes',
      moraleja: 'Para bajar el plazo sin ir más rápido, hay que tener menos cosas empezadas.'
    },
    {
      id: 'mito-serie', tipo: 'mito', dificultad: 3, quien: 'merche',
      planta: 'Aula de formación', titulo: 'Tres máquinas cogidas de la mano',
      enunciado: 'Tres máquinas seguidas, sin sitio para dejar nada entre ellas: si se para una, se paran las tres. Cada una funciona el 90 % del tiempo, y fallan cada una a su aire.',
      datos: [{ k: 'Máquinas', v: '3 seguidas' }, { k: 'Cada una', v: '90 % en marcha' }, { k: 'Sitio entre ellas', v: 'ninguno' }],
      pista: 'Para que la línea ande, tienen que andar las tres a la vez.',
      pregunta: '¿Cuánto tiempo anda la línea, más o menos?',
      opciones: [
        { t: 'Un 73 %', ok: true },
        { t: 'Un 90 %', porque: 'Eso sería si siempre se parasen las tres a la vez.' },
        { t: 'Un 70 %', porque: 'Has restado 10 tres veces. Cerca, pero a veces coinciden dos paradas y no se suman.' },
        { t: 'Un 97 %', porque: 'Encadenar máquinas empeora el conjunto, no lo mejora.' }
      ],
      cuenta: '0,90 × 0,90 × 0,90 = 72,9 %.\n\nCon diez máquinas así saldría un 35 %. Por eso se deja algo de sitio entre estaciones: para que la parada de una no sea la de todas.',
      moraleja: 'En una línea sin huecos, las paradas de cada una son de todas.'
    },
    {
      id: 'mito-teep', tipo: 'mito', dificultad: 3, quien: 'anselmo',
      planta: 'Envasado ficticio', titulo: 'Un 75 % de qué',
      enunciado: 'Tenemos un OEE del 75 %. O sea, que a esa máquina le estamos sacando tres cuartas partes de lo que puede dar. Trabaja un turno de ocho horas al día.',
      datos: [{ k: 'OEE', v: '75 %' }, { k: 'Turnos', v: '1 de 8 h' }, { k: 'El resto del día', v: 'apagada' }],
      pista: 'El OEE solo mira las ocho horas del turno. El día tiene veinticuatro.',
      pregunta: 'Sobre las 24 horas del día, ¿cuánto se aprovecha?',
      opciones: [
        { t: 'Un 25 %', ok: true },
        { t: 'Un 75 %', porque: 'Ese es sobre las ocho horas del turno.' },
        { t: 'Un 33 %', porque: 'Eso es lo que está planificado. Falta multiplicar por el OEE.' },
        { t: 'Un 50 %', porque: 'Un turno es un tercio del día, no dos tercios.' }
      ],
      cuenta: '8 ÷ 24 = 33,3 % del día planificado. 33,3 % × 75 % = 25 %.\n\nEsa cuenta sobre todo el calendario tiene nombre: TEEP. El OEE dice cómo aprovechas el turno; el TEEP, cuánta máquina te queda antes de comprar otra.',
      moraleja: 'Antes de discutir un porcentaje, pregunta sobre qué horas está calculado.'
    },

    /* ================= ¿VERDAD O CUENTO? ================= */
    ...[
      [1, 'merche', 'Tres nueves', 'Con los tres factores al 90 %, el OEE es del 90 %.', false,
        '0,9 × 0,9 × 0,9 = 72,9 %. Tres sobresalientes no hacen un sobresaliente.', 'Los factores se multiplican: siempre sale menos que el peor de ellos, salvo que los otros sean perfectos.'],
      [1, 'paqui', 'La hora más cara', 'Una hora perdida en el cuello es una hora perdida en toda la planta.', true,
        'Nadie puede recuperar lo que el cuello no hizo: las demás estaciones no pueden sacar piezas que no les han llegado.', 'El tiempo del cuello es el tiempo de la planta. Cuídalo como tal.'],
      [1, 'anselmo', 'La prisa bien puesta', 'Si acelero una máquina que no es el cuello, saldrán más piezas por la puerta.', false,
        'Si va antes del cuello, hará más cola. Si va después, esperará más rato. Por la puerta sale lo mismo.', 'Mejorar lo que no es el cuello da trabajo a la máquina, no al cliente.'],
      [1, 'vero', 'La pieza repasada', 'Una pieza que se repasa y acaba saliendo bien cuenta como buena en el OEE.', false,
        'En el factor de calidad solo cuentan las piezas buenas a la primera. La repasada ha gastado tiempo dos veces.', 'Buena a la primera o no cuenta.'],
      [1, 'julian', 'Un rato de descanso', 'Una máquina que no es el cuello puede parar un rato sin que se pierda ni una pieza al final del día.', true,
        'Si hay piezas de reserva delante del cuello y la máquina va sobrada, recupera después lo que dejó de hacer.', 'No todas las paradas cuestan lo mismo: depende de dónde sean.'],
      [2, 'anselmo', 'Equipo de campeones', 'El rendimiento nos ha salido al 112 %. Tenemos un equipo buenísimo.', false,
        'El rendimiento compara con el ritmo ideal de la máquina, y a ese no se le puede ganar. Si pasa de 100 %, el tiempo de ciclo ideal está mal puesto.', 'Un rendimiento por encima del 100 % no es un récord: es un dato mal apuntado.'],
      [2, 'nacho', 'Quién marca el paso', 'El takt time lo marca la máquina más lenta de la línea.', false,
        'El takt lo marca el cliente: tiempo disponible entre piezas pedidas. La máquina más lenta marca el ciclo. Si el ciclo es mayor que el takt, no llegas.', 'Takt es lo que te piden. Ciclo es lo que puedes.'],
      [2, 'paqui', 'La mitad de trastos', 'Al mismo ritmo de salida, con la mitad de lotes dentro el plazo medio baja a la mitad.', true,
        'Es la ley de Little: plazo = lo que hay dentro ÷ lo que sale al día. A mitad de dentro, mitad de plazo.', 'Menos cosas empezadas es menos plazo, sin correr más.'],
      [2, 'julian', 'Parones de cinco segundos', 'Las microparadas de pocos segundos suelen acabar restando en el rendimiento.', true,
        'Nadie las apunta como avería, así que la máquina figura en marcha. Donde aparecen es en las piezas que faltan.', 'Lo que nadie apunta como parada sale en el rendimiento.'],
      [2, 'merche', 'Gemelas', 'Dos máquinas con el mismo OEE tienen el mismo problema.', false,
        'Un 72 % puede ser 80 × 90 × 100 o 100 × 80 × 90. Una pide mantenimiento y la otra, mirar la velocidad y los rechazos.', 'El OEE dice cuánto pierdes. Los factores dicen dónde.'],
      [2, 'julian', 'Cambios cortos', 'Si un cambio pasa de 40 a 10 minutos, puedo hacer lotes cuatro veces más pequeños perdiendo el mismo tiempo en cambios.', true,
        'Cuatro cambios de 10 minutos son los mismos 40 minutos que uno de antes. Mismo tiempo perdido, lotes mucho más pequeños.', 'Los cambios rápidos no son para producir más: son para esperar menos.'],
      [3, 'anselmo', 'Ocupadas al máximo', 'Lo ideal es que todas las máquinas estén ocupadas el 100 % del tiempo.', false,
        'Con altibajos en las llegadas y en los tiempos, las colas se disparan cuando la carga se acerca al 100 %. Y lo que hagan de más las que no son el cuello es almacén.', 'Una máquina con algo de holgura no es un desperdicio: es lo que evita la cola.'],
      [3, 'paqui', 'Lotes gigantes', 'Se puede subir el OEE y a la vez tardar más en entregar.', true,
        'Con lotes más grandes haces menos cambios y sube la disponibilidad. Pero cada pedido espera a que acabe un lote enorme.', 'Un OEE más alto no siempre es una planta mejor. Mira también el plazo.'],
      [3, 'merche', 'La media de la línea', 'El OEE de una línea es la media de los OEE de sus máquinas.', false,
        'La línea saca lo que saca su cuello. Una máquina rápida y perfecta al lado sube la media, pero no las piezas.', 'Para una línea, calcula el OEE sobre lo que sale al final y el ritmo del cuello.'],
      [3, 'anselmo', 'Mi fábrica es mejor', 'Si nuestra planta tiene un 80 % y la otra un 70 %, nosotros trabajamos mejor.', false,
        'Depende de cuántos cambios hace cada una, de qué ciclo ideal usan y de si apuntan todas las paradas. Con criterios distintos, el número no se puede comparar.', 'El OEE sirve para compararte contigo mismo el mes pasado.'],
      [3, 'vero', 'El 85 de oro', 'Un OEE del 85 % es la nota mínima que debe tener cualquier fábrica.', false,
        'El 85 % es una referencia clásica del TPM, pensada para fabricación en serie. Con lotes cortos y muchos cambios, un 60 % puede estar muy bien.', 'El objetivo sale de tus pérdidas, no de un número redondo.']
    ].map(([dificultad, quien, titulo, frase, verdad, cuenta, moraleja], i) => ({
      id: 'verdad-' + (i + 1), tipo: 'verdad', dificultad, quien,
      planta: 'En la máquina del café', titulo, enunciado: frase, verdad, cuenta, moraleja,
      pregunta: '¿Verdad o cuento?'
    }))
  ];

  /* Plantas para las preguntas generadas. La pieza da nombre a la unidad y color a la cinta. */
  const PLANTAS = [
    { nombre: 'Galletas ficticias', pieza: 'cajas', color: '#e0a458', est: [['Amasado', 'tanque'], ['Horneado', 'horno'], ['Envasado', 'envase'], ['Paletizado', 'palet']] },
    { nombre: 'Automoción (ficticia)', pieza: 'puertas', color: '#8fb3c7', est: [['Estampado', 'prensa'], ['Soldadura', 'robot'], ['Pintura', 'cabina'], ['Montaje', 'mesa']] },
    { nombre: 'Aceites ficticios', pieza: 'garrafas', color: '#d9b43a', est: [['Filtrado', 'tanque'], ['Llenado', 'llenadora'], ['Etiquetado', 'envase'], ['Paletizado', 'palet']] },
    { nombre: 'Muebles ficticios', pieza: 'sillas', color: '#b98555', est: [['Corte', 'torno'], ['Lijado', 'mesa'], ['Barnizado', 'cabina'], ['Embalaje', 'envase']] },
    { nombre: 'Electrónica ficticia', pieza: 'placas', color: '#58a57b', est: [['Pasta', 'llenadora'], ['Colocación', 'robot'], ['Horno', 'horno'], ['Prueba', 'control']] },
    { nombre: 'Cerámica ficticia', pieza: 'platos', color: '#e7e1d3', est: [['Prensado', 'prensa'], ['Esmaltado', 'cabina'], ['Cocción', 'horno'], ['Revisión', 'control']] },
    { nombre: 'Quesería ficticia', pieza: 'quesos', color: '#f0d27a', est: [['Cuajado', 'tanque'], ['Prensado', 'prensa'], ['Salado', 'tanque'], ['Envasado', 'envase']] },
    { nombre: 'Farmacéutica ficticia', pieza: 'botes', color: '#eef2f0', est: [['Mezcla', 'tanque'], ['Compresión', 'prensa'], ['Envasado', 'envase'], ['Control', 'lab']] },
    { nombre: 'Mecanizado ficticio', pieza: 'ejes', color: '#aab6bd', est: [['Torneado', 'torno'], ['Fresado', 'torno'], ['Temple', 'horno'], ['Medición', 'control']] },
    { nombre: 'Refrescos ficticios', pieza: 'packs', color: '#d9603b', est: [['Mezcla', 'tanque'], ['Llenado', 'llenadora'], ['Retractilado', 'horno'], ['Paletizado', 'palet']] },
    { nombre: 'Juguetes ficticios', pieza: 'muñecos', color: '#e889a0', est: [['Inyección', 'prensa'], ['Pintura', 'cabina'], ['Montaje', 'mesa'], ['Embalaje', 'envase']] },
    { nombre: 'Zapatería ficticia', pieza: 'pares', color: '#a9744f', est: [['Troquelado', 'prensa'], ['Cosido', 'mesa'], ['Pegado', 'robot'], ['Encajado', 'envase']] }
  ];

  /* Lo que se dice en las preguntas generadas: [quién, título, enunciado]. */
  const FRASES = {
    cuello: [
      ['paqui', 'Baja a la línea', 'Estos son los tiempos medidos esta mañana. Antes de mover a nadie, quiero saber quién manda.'],
      ['nacho', 'Alguien nos frena', 'Vamos tarde con el pedido y cada uno le echa la culpa al de al lado. Dime tú quién es.'],
      ['anselmo', 'Señale con el dedo', 'Me han enseñado cuatro estaciones y todas parecen ocupadísimas. ¿A cuál miro?'],
      ['julian', 'Dónde pongo la oreja', 'Solo tengo tiempo de mimar una estación. Que sea la que manda.']
    ],
    'cuello-efectivo': [
      ['julian', 'Con las paradas puestas', 'En la hoja falta lo importante: cuánto rato pasa parada cada una. Ya lo he añadido yo.'],
      ['paqui', 'El papel lo aguanta todo', 'Sin averías mandaría una. Con lo que se paran, manda otra. Ojo.']
    ],
    capacidad: [
      ['nacho', '¿Cuánto puedo prometer?', 'Tengo al cliente al teléfono y quiere un número por hora. Uno que luego sea verdad.'],
      ['anselmo', 'El máximo de la casa', 'Sin averías y con todo a favor, ¿a cuánto llega esta línea?']
    ],
    refuerzo: [
      ['anselmo', 'Una máquina más', 'Hay dinero para una máquina y la pondremos en el cuello. Me han dicho que doblaremos la producción.'],
      ['julian', 'Hueco para otra', 'Llega una máquina igual que la del cuello. La enchufo mañana. ¿Cuánto vamos a notar?']
    ],
    oee: [
      ['paqui', 'El parte de anoche', 'Aquí tienes el parte del turno de noche. Yo ya he hecho la cuenta, a ver si te sale lo mismo.'],
      ['anselmo', 'Un solo número', 'No me cuente la vida de la máquina. Deme un número.'],
      ['merche', 'Ejercicio de clase', 'Turno, paradas, piezas y rechazos. Con esto ya se puede.']
    ],
    ojo: [
      ['julian', 'A ojo de buen cubero', 'Los veteranos lo sacan sin calculadora. Mira el parte y pon la aguja donde creas.'],
      ['paqui', 'Pon la aguja', 'Nada de calculadora. Échale un vistazo al parte y dime por dónde anda el OEE.'],
      ['merche', 'Con el ojo entrenado', 'Estimar bien es media profesión. ¿Dónde caería la aguja?']
    ],
    factor: [
      ['paqui', '¿Por dónde se nos va?', 'El OEE ya sé que es malo. Lo que quiero saber es cuál de los tres nos hunde.'],
      ['anselmo', 'A quién llamo', 'Si es disponibilidad llamo a Julián, si es calidad a Vero. ¿A quién llamo?']
    ],
    perdida: [
      ['paqui', 'Minutos perdidos', 'Vamos a poner todas las pérdidas en minutos, que así se pueden comparar. ¿Cuál es la más gorda?'],
      ['julian', 'La que más duele', 'Averías, cambios, ritmo o rechazos. Pásalo todo a minutos y dime cuál se come más turno.']
    ],
    inverso: [
      ['vero', 'Falta un número', 'Al parte le ha caído el café encima y no se lee el rendimiento. El resto está claro.'],
      ['merche', 'La casilla en blanco', 'Si sabes multiplicar, sabes despejar. Falta el rendimiento.']
    ],
    duelo: [
      ['anselmo', 'Mañana contra tarde', 'El turno de tarde presume de haber hecho más piezas. ¿Quién ha trabajado mejor?'],
      ['paqui', 'Pique entre turnos', 'Misma máquina, mismo producto, dos turnos. Hay una comida en juego.']
    ],
    little: [
      ['nacho', '¿Cuándo sale lo mío?', 'El cliente pregunta y yo miro al techo. Con dos números tendría que bastar.'],
      ['paqui', 'Cuenta los carros', 'He contado los lotes que hay por el suelo y los que salen al día. Saca tú el resto.']
    ],
    takt: [
      ['nacho', 'El ritmo del cliente', 'Este es el pedido diario. ¿Cada cuánto tiene que caer una pieza al final de la línea?'],
      ['paqui', 'Al compás', 'Quiero poner el ritmo en el panel de la línea. Descuenta el bocadillo, que luego no salen las cuentas.']
    ]
  };

  const TEXTOS = {
    titulo: 'Adivina el OEE',
    lema: 'En algún sitio de esta fábrica hay un atasco. Encuéntralo.',
    que: 'El OEE dice qué parte del turno acabó siendo producto bueno. El resto se perdió por el camino, y aquí se aprende a ver por dónde.',
    aviso: 'Escenarios ficticios. Los resultados de planta salen de los modelos de line-sim, del mismo autor. Ninguna empresa real, ningún dato real.'
  };

  return { ESCENARIOS, GENTE, PLANTAS, FRASES, TEXTOS };
})();
if (typeof module !== 'undefined') module.exports = Datos;
