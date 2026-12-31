/* Escenarios de «Adivina el OEE».
   Todos ficticios. Los resultados de plantas vienen de los modelos de line-sim
   (github.com/javiergonzalezmartinez/line-sim), con datos inventados.
   Campos calculados (cuello, capacidad, oee, factor, little) se resuelven en motor.js:
   aquí solo van los datos y el texto. */
const Datos = (() => {
  'use strict';

  const ESCENARIOS = [
    /* ---------- DIFICULTAD 1: mirar la línea ---------- */
    {
      id: 'cuello-farma',
      tipo: 'cuello',
      dificultad: 1,
      planta: 'Farmacéutica ficticia',
      titulo: 'Compresión a tope',
      enunciado: 'Una línea de comprimidos, cuatro estaciones, un solo producto. Los tiempos son los que son y nadie se pone enfermo.',
      linea: [
        { n: 'Pesada', m: 1, min: 3.0 },
        { n: 'Compresión', m: 1, min: 4.5 },
        { n: 'Recubrimiento', m: 2, min: 2.0 },
        { n: 'Envasado', m: 1, min: 1.5 }
      ],
      pregunta: '¿Qué estación marca el ritmo de la línea?',
      esperado: 'Compresión',
      moraleja: 'El cuello no es la máquina más lenta por pieza: es la que menos piezas por hora saca contando cuántas hay.'
    },
    {
      id: 'cuello-bicis',
      tipo: 'cuello',
      dificultad: 1,
      planta: 'Fábrica de bicis (ficticia)',
      titulo: 'Bancos de sobra',
      enunciado: 'Montaje de bicicletas. Hay bancos nuevos sin estrenar y el jefe de taller pide otro. Los números del turno:',
      linea: [
        { n: 'Ruedas', m: 2, min: 2.2 },
        { n: 'Montaje final', m: 5, min: 6.0 },
        { n: 'Prueba en carretera', m: 2, min: 1.5 },
        { n: 'Embalaje', m: 1, min: 1.1 }
      ],
      pregunta: '¿Dónde se atasca la fábrica?',
      esperado: 'Montaje final',
      moraleja: 'Cinco personas en el montaje final. Aquí no faltan bancos: faltan manos.'
    },
    {
      id: 'cap-yogur',
      tipo: 'capacidad',
      dificultad: 1,
      planta: 'Yogurtera (ficticia)',
      titulo: '¿Cuánto sale del yogur?',
      enunciado: 'La línea de tazas, con el fermentador ya lleno y sin cambios de producto. Cada estación con sus máquinas:',
      linea: [
        { n: 'Pasteurizador', m: 1, min: 1.6 },
        { n: 'Mezcla con fruta', m: 1, min: 1.3 },
        { n: 'Llenado', m: 2, min: 3.4 },
        { n: 'Paletizado', m: 1, min: 1.5 }
      ],
      unidad: 'tazas/h',
      pregunta: '¿Cuántas tazas por hora puede sacar la planta como mucho?',
      esperado: '35,3 tazas/h',
      moraleja: 'Sumar las capacidades de todas las estaciones da un número precioso y falso: la planta no pasa del cuello.'
    },
    {
      id: 'cuello-detergente',
      tipo: 'cuello',
      dificultad: 1,
      planta: 'Detergentes (ficticia)',
      titulo: 'Casi empatados',
      enunciado: 'Línea de garrafas. Dos estaciones van casi al mismo ritmo, que es la peor manera de tener un cuello: no lo ves.',
      linea: [
        { n: 'Dosificación', m: 1, min: 1.2 },
        { n: 'Mezcladores', m: 2, min: 3.3 },
        { n: 'Llenado', m: 3, min: 4.7 },
        { n: 'Paletizado', m: 2, min: 2.3 }
      ],
      nota: 'Mezcladores 36,4/h y llenado 38,3/h: la diferencia es de un 5 %, pero manda el de 36,4.',
      pregunta: '¿Cuál manda?',
      esperado: 'Mezcladores',
      moraleja: 'Cuando dos estaciones van casi iguales, el cuello es la más lenta por poco. La otra se queda esperando un rato en cada vuelta.'
    },
    {
      id: 'oee-turno',
      tipo: 'oee',
      dificultad: 1,
      planta: 'Envasado ficticio',
      titulo: 'El turno de ocho horas',
      enunciado: 'Una envasadora, un turno, los números del parte. El encargado dice que «ha ido bien».',
      turno: 480, averia: 48, cambio: 24, ciclo: 2.0, piezas: 190, rechazadas: 10,
      pregunta: '¿Cuál es el OEE del turno?',
      esperado: '75,0 %',
      moraleja: 'El OEE se multiplica, no se suma: un factor flojo arrastra a los otros dos.'
    },
    {
      id: 'oee-rechazos',
      tipo: 'oee',
      dificultad: 1,
      planta: 'Galletas ficticias',
      titulo: 'Diez por ciento a la basura',
      enunciado: 'Horno de galletas. La máquina va fina, pero el control de peso tira una de cada diez.',
      turno: 480, averia: 20, cambio: 10, ciclo: 1.2, piezas: 340, rechazadas: 34,
      pregunta: '¿Cuál es el OEE?',
      esperado: '76,5 %',
      moraleja: 'Tirar producto es una pérdida de calidad, y la calidad multiplica: un 10 % menos se lleva un 10 % del total.'
    },
    {
      id: 'factor-averias',
      tipo: 'factor',
      dificultad: 1,
      planta: 'Mecanizado ficticio',
      titulo: 'La máquina que se para',
      enunciado: 'Un centro de mecanizado con muchas paradas y, cuando anda, un ritmo decente. El jefe de mantenimiento pide dos personas más.',
      turno: 480, averia: 96, cambio: 24, ciclo: 1.5, piezas: 216, rechazadas: 6,
      pregunta: '¿Qué factor del OEE se lleva la peor parte?',
      esperado: 'Disponibilidad',
      moraleja: 'Antes de comprar una máquina, mira cuánto tiempo está parada la que ya tienes.'
    },
    {
      id: 'cap-plastico',
      tipo: 'capacidad',
      dificultad: 1,
      planta: 'Plásticos ficticios',
      titulo: 'El techo de la nave',
      enunciado: 'Inyección y montaje de piezas. El comercial ha prometido una entrega gorda y pregunta hasta dónde se puede llegar.',
      linea: [
        { n: 'Extrusión', m: 2, min: 0.8 },
        { n: 'Inyección', m: 4, min: 2.4 },
        { n: 'Montaje', m: 3, min: 3.0 },
        { n: 'Etiquetado', m: 1, min: 0.9 }
      ],
      pregunta: '¿Cuántas piezas por hora puede prometer, como mucho?',
      esperado: '60,0 piezas/h',
      moraleja: 'La planta entera vale lo que su estación más lenta. Lo demás es capacidad que se queda mirando.'
    },
    {
      id: 'oee-definicion',
      tipo: 'mito',
      dificultad: 1,
      planta: 'Aula de formación',
      titulo: 'Qué mide el OEE',
      enunciado: 'Primer día de formación. El formador dibuja tres cajas en la pizarra y pregunta qué significan.',
      datos: [
        { k: 'OEE', v: 'un solo número' },
        { k: 'Factores', v: 'tres' }
      ],
      pregunta: '¿Cómo se junta el OEE a partir de sus tres factores?',
      opciones: [
        { t: 'Se multiplican: disponibilidad × rendimiento × calidad', ok: true },
        { t: 'Se suman: disponibilidad + rendimiento + calidad', ok: false },
        { t: 'Se coge el mayor de los tres', ok: false },
        { t: 'Es solo el tiempo que la máquina está en marcha', ok: false }
      ],
      cuenta: 'OEE = A × P × Q. Con A = 85 %, P = 93 % y Q = 95 %, el OEE es 0,85 × 0,93 × 0,95 = 75,1 %. Sumarlos daría 273 %, que no significa nada.\n\nA = tiempo que la máquina trabaja / tiempo que debería trabajar.\nP = lo que produce frente a lo que podría a su ritmo ideal.\nQ = lo bueno frente a lo producido.',
      moraleja: 'Tres factores que se multiplican: cada pérdida se come parte de las otras.'
    },

    /* ---------- DIFICULTAD 2: decidir ---------- */
    {
      id: 'mejora-prensa',
      tipo: 'mejora',
      dificultad: 2,
      planta: 'Automoción (ficticia)',
      titulo: 'La prensa y el troquel',
      enunciado: 'Una sola prensa para cuatro referencias en rotación. Cambiar de troquel son 45 minutos y el 75 % de los lotes pillan cambio.',
      datos: [
        { k: 'Plazo medio', v: '2,6 días' },
        { k: 'Prensas', v: '1' },
        { k: 'Referencias', v: '4 en rotación' },
        { k: 'Cambio de troquel', v: '45 min' }
      ],
      pregunta: 'Tres medidas recortan lo mismo: unos 0,9 días. ¿Cuál de ellas no cuesta comprar nada?',
      opciones: [
        { t: 'Agrupar la misma pieza en las colas', ok: true },
        { t: 'Comprar una segunda prensa', ok: false },
        { t: 'Reducir a la mitad el cambio de troquel', ok: false },
        { t: 'Meter un turno más de prensa', ok: false }
      ],
      cuenta: 'En el modelo de automoción de line-sim (datos ficticios), una segunda prensa, medio cambio de troquel y agrupar la misma pieza recortan cada uno unos 0,9 de los 2,6 días de plazo.\n\nLa regla de colas no cuesta dinero. La prensa y el troquel, sí.',
      moraleja: 'Antes de comprar, ordenar la cola.'
    },
    {
      id: 'mejora-tanque',
      tipo: 'mejora',
      dificultad: 2,
      planta: 'Yogurtera (ficticia)',
      titulo: 'Siete horas que no se aceleran',
      enunciado: 'La fermentación dura siete horas y no hay manera de correrla. Tres tanques, y la llenadora esperando con los brazos cruzados.',
      datos: [
        { k: 'Plazo medio', v: '3,8 días' },
        { k: 'Fermentación', v: '7 h' },
        { k: 'Tanques', v: '3' },
        { k: 'Llenadoras', v: '2' }
      ],
      pregunta: '¿Qué mejora recorta el plazo de verdad?',
      opciones: [
        { t: 'Un cuarto tanque de fermentación', ok: true },
        { t: 'Una tercera llenadora', ok: false },
        { t: 'Un segundo pasteurizador', ok: false },
        { t: 'Llenadoras más rápidas', ok: false }
      ],
      cuenta: 'En el modelo de alimentación de line-sim, un cuarto tanque recorta unos 0,4 de los 3,8 días; una tercera llenadora no cambia nada que se note.\n\nCon tres tanques de siete horas, la planta pasa más tiempo esperando a que fermente que llenando.',
      moraleja: 'El cuello es el que tiene el tiempo más largo, no el que parece más cargado.'
    },
    {
      id: 'mejora-lavado',
      tipo: 'mejora',
      dificultad: 2,
      planta: 'Detergentes (ficticia)',
      titulo: 'Enjuagar entre productos',
      enunciado: 'Cuatro productos y una llenadora que se pasa media vida enjuagando entre uno y otro. Los mezcladores parecen ocupadísimos.',
      datos: [
        { k: 'Plazo medio', v: '3,3 días' },
        { k: 'Productos', v: '4' },
        { k: 'Llenadoras', v: '3' },
        { k: 'Mezcladores', v: '2' }
      ],
      pregunta: '¿Qué harías primero?',
      opciones: [
        { t: 'Mitad de tiempo de cambio en el llenado', ok: true },
        { t: 'Un tercer mezclador', ok: false },
        { t: 'Un segundo paletizador', ok: false },
        { t: 'Un turno extra de dosificación', ok: false }
      ],
      cuenta: 'En el modelo: una cuarta línea de llenado o medio cambio recortan unos 0,75 de los 3,3 días; un tercer mezclador, unos 0,1.\n\nLos mezcladores no van lentos: esperan porque los tanques de almacén están llenos y el llenado no desagua.',
      moraleja: 'El recurso que parece ocupado puede estar simplemente esperando.'
    },
    {
      id: 'mejora-manos',
      tipo: 'mejora',
      dificultad: 2,
      planta: 'Bicis (ficticia)',
      titulo: 'Sobran bancos, faltan manos',
      enunciado: 'La misma gente se mueve entre cuatro tipos de banco. La máquina más cargada de la fábrica está al 23 %.',
      datos: [
        { k: 'Plazo medio', v: '3,3 días' },
        { k: 'Máquina más cargada', v: '23 %' },
        { k: 'Bancos', v: 'de sobra' },
        { k: 'Turnos', v: 'con la misma gente' }
      ],
      pregunta: '¿Qué mejora el plazo?',
      opciones: [
        { t: 'Una persona más en cada turno', ok: true },
        { t: 'Otro banco de montaje', ok: false },
        { t: 'Otra estación de prueba en carretera', ok: false },
        { t: 'Un segundo puesto de embalaje', ok: false }
      ],
      cuenta: 'En el modelo: una persona más por turno recorta 1,0 de los 3,3 días; medio cambio de modelo, 0,6; otro banco de montaje, 0,2.\n\nLa máquina más cargada está al 23 %: mirando solo máquinas, esta planta no tiene ningún problema.',
      moraleja: 'Si el recurso más ocupado está al 23 %, el cuello no es una máquina.'
    },
    {
      id: 'mejora-laboratorio',
      tipo: 'mejora',
      dificultad: 2,
      planta: 'Farmacéutica ficticia',
      titulo: 'QC y QA a las cinco',
      enunciado: 'Los lotes no esperan a las máquinas: esperan a que el laboratorio saque la muestra y a que QA firme el registro. Los dos cierran a las cinco.',
      datos: [
        { k: 'Cuarentena', v: 'espera a QC' },
        { k: 'Revisión', v: 'espera a QA' },
        { k: 'Laboratorio', v: 'de 8 a 17' },
        { k: 'Máquinas', v: 'con capacidad de sobra' }
      ],
      pregunta: '¿Qué recorta el plazo de un lote?',
      opciones: [
        { t: 'Abrir QC y QA día y noche', ok: true },
        { t: 'Otra compresora', ok: false },
        { t: 'Un almacén intermedio más grande', ok: false },
        { t: 'Una envasadora más rápida', ok: false }
      ],
      cuenta: 'En el modelo farmacéutico de line-sim, con los laboratorios y QA abiertos día y noche el plazo baja un tercio.\n\nUn lote pasa horas esperando papeles y firmas, no máquinas.',
      moraleja: 'El cuello también puede ser un horario de oficina.'
    },
    {
      id: 'little-plazo',
      tipo: 'little',
      dificultad: 2,
      planta: 'Logística ficticia',
      titulo: 'Treinta lotes dentro',
      enunciado: 'El jefe de planta quiere saber cuánto tarda un pedido. No hay sistema que lo diga, pero hay dos números fiables.',
      entran: 12, dentro: 30,
      datos: [
        { k: 'Entran', v: '12 lotes/día' },
        { k: 'Hay dentro', v: '30 lotes' },
        { k: 'Salen', v: '12 lotes/día' }
      ],
      pregunta: 'Con la ley de Little, ¿cuánto tarda un lote de media?',
      esperado: '2,5 días',
      moraleja: 'Si metes más lotes de los que salen, la cola crece y el plazo sube aunque nadie vaya más lento.'
    },
    {
      id: 'mito-buffer',
      tipo: 'mito',
      dificultad: 2,
      planta: 'Aula de formación',
      titulo: 'Más sitio en el buffer',
      enunciado: 'Hay atasco antes de una estación. La propuesta de siempre: doblar el buffer que hay en medio.',
      datos: [
        { k: 'Buffer', v: '4 piezas' },
        { k: 'Averías', v: 'frecuentes' },
        { k: 'Cuello', v: 'el de siempre' }
      ],
      pregunta: '¿Qué consigue un buffer más grande?',
      opciones: [
        { t: 'Desacopla las estaciones, pero no acelera al cuello', ok: true },
        { t: 'Sube la producción aunque el cuello no cambie', ok: false },
        { t: 'No sirve absolutamente para nada', ok: false },
        { t: 'Elimina el cuello de la línea', ok: false }
      ],
      cuenta: 'El buffer compra tiempo: si una estación se para, la de antes sigue un rato y la de después no se queda seca. Lo que no hace es fabricar más deprisa.\n\nCon el cuello al mismo ritmo, la línea sigue saliendo a lo mismo, solo que con más piezas esperando dentro.',
      moraleja: 'El buffer compra tiempo, no capacidad.'
    },
    {
      id: 'factor-ritmo',
      tipo: 'factor',
      dificultad: 2,
      planta: 'Envasado ficticio',
      titulo: 'Siempre en marcha, siempre justa',
      enunciado: 'La envasadora casi no se para: 12 minutos de avería en todo el turno. Pero hace menos piezas de las que debería.',
      turno: 480, averia: 12, cambio: 0, ciclo: 1.0, piezas: 400, rechazadas: 4,
      pregunta: '¿Qué factor se lleva la peor parte?',
      esperado: 'Rendimiento',
      moraleja: 'Con la máquina casi siempre en marcha, lo que falla son las microparadas y el ritmo: el rendimiento.'
    },

    /* ---------- DIFICULTAD 3: lo que engaña ---------- */
    {
      id: 'trampa-bobinas',
      tipo: 'mito',
      dificultad: 3,
      planta: 'Automoción (ficticia)',
      titulo: 'El desorden ayudaba',
      enunciado: 'Las bobinas esperan de media medio día en el almacén antes de la prensa. Alguien propone reducir esa espera a la mitad: menos tiempo muerto, menos plazo.',
      datos: [
        { k: 'Plazo medio', v: '2,6 días' },
        { k: 'Referencias', v: '4 en rotación estricta' },
        { k: 'Lotes con cambio', v: '75 %' },
        { k: 'Espera en almacén', v: 'medio día' }
      ],
      pregunta: '¿Qué pasa si reduces la espera a la mitad?',
      opciones: [
        { t: 'Empeora: el plazo sube unos 0,8 días', ok: true },
        { t: 'Mejora: menos espera, menos plazo', ok: false },
        { t: 'No cambia nada', ok: false },
        { t: 'Mejora solo si hay más de cuatro referencias', ok: false }
      ],
      cuenta: 'En el modelo de automoción: con la espera a la mitad, los lotes conservan la rotación estricta y los que pillan cambio de troquel pasan del 75 % al 84 %. El plazo sube unos 0,8 días.\n\nLa prensa vivía del desorden: de vez en cuando dos lotes de la misma pieza caían seguidos y se ahorraba un cambio. Agrupar la misma pieza lo hace a propósito, y gratis.',
      moraleja: 'Un cambio que parece obvio puede empeorar el sistema. Por eso se simula antes de tocar.'
    },
    {
      id: 'cuello-paradas',
      tipo: 'cuello-efectivo',
      dificultad: 3,
      planta: 'Metálicas ficticias',
      titulo: 'La media engaña',
      enunciado: 'Cuatro estaciones. En el papel, una es la más lenta. En el taller, la que más se para.',
      linea: [
        { n: 'Corte', m: 1, min: 1.6, parada: 0.30 },
        { n: 'Soldadura', m: 2, min: 2.4, parada: 0 },
        { n: 'Pintura', m: 1, min: 1.7, parada: 0.05 },
        { n: 'Embalaje', m: 1, min: 1.4, parada: 0 }
      ],
      nota: 'En el papel manda pintura (35,3/h). Con las paradas, corte se queda en 26,3 y pasa a ser el cuello.',
      pregunta: 'Contando las paradas, ¿dónde está el cuello?',
      esperado: 'Corte',
      moraleja: 'Un cuello no es solo el tiempo de ciclo: es tiempo de ciclo más lo que está parado.'
    },
    {
      id: 'oee-cambio',
      tipo: 'oee',
      dificultad: 3,
      planta: 'Cosméticos ficticios',
      titulo: 'Dos horas de cambio',
      enunciado: 'Un turno, tres productos y una limpieza entre ellos que nadie quiere mirar. El parte dice que la máquina «solo ha parado para cambiar».',
      turno: 480, averia: 0, cambio: 120, ciclo: 1.5, piezas: 200, rechazadas: 8,
      pregunta: '¿Cuál es el OEE del turno?',
      esperado: '60,0 %',
      moraleja: 'El cambio de producto es una pérdida de disponibilidad, no una pausa gratis.'
    },
    {
      id: 'cap-turnos',
      tipo: 'capacidad',
      dificultad: 3,
      planta: 'Piezas ficticias',
      titulo: 'Dos turnos',
      enunciado: 'La línea ya está a su ritmo máximo y sin paradas. La dirección pregunta cuánto se puede entregar al día trabajando dos turnos de ocho horas.',
      linea: [
        { n: 'Corte', m: 2, min: 2.0 },
        { n: 'Plegado', m: 1, min: 2.4 },
        { n: 'Montaje', m: 2, min: 2.0 },
        { n: 'Etiquetado', m: 1, min: 1.0 }
      ],
      horas_dia: 16,
      pregunta: '¿Cuántas piezas al día salen con dos turnos?',
      esperado: '400 piezas/día',
      moraleja: 'Los turnos multiplican las horas, no el cuello: si el cuello va a 25 por hora, dos turnos son 16 horas a 25.'
    },
    {
      id: 'mito-cuello-muda',
      tipo: 'mito',
      dificultad: 3,
      planta: 'Aula de formación',
      titulo: 'Arreglas el cuello y…',
      enunciado: 'Por fin has mejorado la estación que lo limitaba todo. Enhorabuena. Ahora, la pregunta incómoda.',
      datos: [
        { k: 'Cuello de ayer', v: 'resuelto' },
        { k: 'Detector', v: 'periodos activos' }
      ],
      pregunta: '¿Qué pasa después de mejorar el cuello?',
      opciones: [
        { t: 'El cuello se muda a otra estación y hay que volver a mirar', ok: true },
        { t: 'La planta se queda sin cuello para siempre', ok: false },
        { t: 'El cuello sigue exactamente donde estaba', ok: false },
        { t: 'El OEE sube un 100 % asegurado', ok: false }
      ],
      cuenta: 'En line-sim, el detector de cuello cambiante (método de periodos activos) enseña que el cuello se mueve entre estaciones dentro de la misma semana.\n\nMejorar el de ahora no borra el problema: lo traslada. La pregunta «¿qué mejoro primero?» se vuelve a hacer cada vez.',
      moraleja: 'El cuello se muda. La pregunta se repite.'
    },
    {
      id: 'factor-calidad',
      tipo: 'factor',
      dificultad: 3,
      planta: 'Vidrio ficticio',
      titulo: 'La máquina va perfecta',
      enunciado: 'Horno que casi no se para y va al ritmo que debe. El problema está en lo que sale.',
      turno: 480, averia: 10, cambio: 0, ciclo: 1.0, piezas: 460, rechazadas: 60,
      pregunta: '¿Qué factor se lleva la peor parte?',
      esperado: 'Calidad',
      moraleja: 'Con la máquina casi perfecta, el dinero se va en lo que se tira.'
    },
    {
      id: 'cuello-bloqueo',
      tipo: 'cuello',
      dificultad: 3,
      planta: 'Conservas ficticias',
      titulo: 'La que se para no es la culpable',
      enunciado: 'El envasado se pasa el día parado: el buffer de salida está lleno y no puede soltar nada. Todos miran al envasado.',
      linea: [
        { n: 'Envasado', m: 1, min: 1.5 },
        { n: 'Paletizado', m: 1, min: 2.0 },
        { n: 'Etiquetado', m: 1, min: 0.8 }
      ],
      nota: 'Envasado saca 40 piezas/h y paletizado 30: el buffer se llena, envasado se bloquea y acaba produciendo 30. El que se para es la víctima.',
      pregunta: '¿Dónde está el cuello de verdad?',
      esperado: 'Paletizado',
      moraleja: 'La estación que se para puede ser la víctima. El cuello es la de después que no desagua.'
    },
    {
      id: 'little-dentro',
      tipo: 'little',
      dificultad: 3,
      planta: 'Logística ficticia',
      titulo: 'Bajar el plazo sin comprar',
      enunciado: 'El cliente quiere dos días de plazo. La entrada no se puede tocar: veinte lotes al día, todos los días.',
      entran: 20, dentro: 60, objetivo_dias: 2,
      datos: [
        { k: 'Entran', v: '20 lotes/día' },
        { k: 'Hay dentro', v: '60 lotes' },
        { k: 'Plazo actual', v: '3 días' }
      ],
      pregunta: '¿Cuántos lotes puede haber dentro como mucho para cumplir?',
      esperado: '40 lotes',
      moraleja: 'Para bajar el plazo hay que bajar lo que hay dentro, no meter más.'
    }
  ];

  const TEXTOS = {
    titulo: 'Adivina el OEE',
    lema: 'Doce preguntas de planta. En algún sitio hay un cuello y alguien tiene que decir dónde.',
    intro: 'Te dan una línea, sus tiempos y sus paradas. Tú dices dónde se atasca, cuánto OEE tiene o qué arreglarías primero. Al responder sale la cuenta hecha, que es donde se aprende.',
    aviso: 'Escenarios ficticios, hechos con los modelos de line-sim del mismo autor. Ninguna empresa real, ningún dato real.'
  };

  return { ESCENARIOS, TEXTOS };
})();
if (typeof module !== 'undefined') module.exports = Datos;
