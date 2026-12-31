# Adivina el OEE

Quiz de fábrica para el navegador: encuentra el cuello de botella, pon la aguja del OEE a ojo y decide qué arreglar primero. Al responder, la línea se pone en marcha y se ve el atasco, con la cuenta hecha al lado.

![Portada](capturas/portada.png)

**Jugar:** https://javiergonzalezmartinez.github.io/adivina-oee/

También funciona sin servidor: descarga el repositorio y abre `index.html`.

## De qué va

Seis personajes de una fábrica (la encargada, mantenimiento, calidad, dirección, el comercial y la formadora) te traen problemas con sus números. Tú respondes y el juego te enseña la cuenta. Si fallas, te dice qué error has cometido: «has sumado las estaciones», «te has dejado los rechazos».

| Una ronda | El atasco, al responder | La aguja |
|---|---|---|
| ![Ronda](capturas/ronda.png) | ![Atasco](capturas/atasco.png) | ![Aguja](capturas/aguja.png) |

![En ordenador](capturas/ordenador.png)

### Modos

- **Turno**: doce preguntas de fácil a difícil. Cada cuatro, una de poner la aguja.
- **Parte del día**: seis preguntas, las mismas para todo el mundo en esa fecha. El resultado se puede compartir sin destripar las respuestas.
- **Sin parar**: hasta la tercera avería, cada vez más difícil.
- **Entrenar un tema**: ocho preguntas de cuellos, OEE, plazos o decisiones.

Al acabar, el juego calcula **tu propio OEE**: las pistas cuentan como paradas (disponibilidad), el tiempo de respuesta como ritmo (rendimiento) y los aciertos como calidad. Primero te pide que lo adivines.

Hay además una chuleta con las fórmulas, una mesa de pruebas para mover los números de un turno y ver la cascada de pérdidas, doce medallas y un carnet con seis niveles.

### Quince tipos de pregunta

| Tema | Tipos |
|---|---|
| Cuellos y capacidad | Cuello, cuello con paradas, capacidad de la línea, qué pasa al añadir una máquina |
| OEE y sus pérdidas | Calcularlo, estimarlo a ojo, factor más flojo, pérdida mayor en minutos, despejar el dato que falta, duelo de turnos |
| Plazos y ritmo | Ley de Little y takt time |
| Decidir en planta | Qué arreglar primero, lo que engaña, y ¿verdad o cuento? |

## De dónde salen los escenarios

Hay **47 escenarios escritos a mano** y doce tipos que además **se generan** con números nuevos cada vez. El generador descarta los casos dudosos: cuellos casi empatados, rendimientos imposibles u opciones demasiado parecidas.

Todos son **ficticios**. No describen ninguna empresa, planta ni marca real.

Los resultados de planta que se citan en varias preguntas de «qué arreglar primero» y en «El desorden ayudaba» salen de [line-sim](https://github.com/javiergonzalezmartinez/line-sim), el simulador de plantas ficticias del mismo autor. Por ejemplo, en el modelo de automoción una segunda prensa, reducir a la mitad el cambio de troquel y agrupar la misma pieza recortan cada uno unos 0,9 de los 2,6 días de plazo. Son cifras del modelo, no de una fábrica real.

## Lo que no hace

- El OEE es el simplificado de tres factores sobre el tiempo del turno. No separa paradas planificadas ni tiempos ideales por producto.
- La línea dibujada usa los tiempos de cada estación, pero está acelerada y empieza con algo de cola para que el atasco se vea en segundos. Las cuentas salen de las fórmulas, no del dibujo.
- La mesa de pruebas sirve para entender cómo se mueve el número, no para auditar una planta.

## Cómo está hecho

JavaScript sin bibliotecas, sin compilar y sin imágenes: la línea se dibuja en un lienzo y lo demás es SVG y CSS. El progreso se guarda en el navegador y no se envía nada. Los tipos de letra (Barlow y Barlow Condensed, licencia OFL) van en el repositorio.

| Archivo | Qué hace |
|---|---|
| `js/datos.js` | Escenarios, personajes, plantas y frases. Lo primero que tocar para añadir contenido |
| `js/motor.js` | Cuentas, opciones con el porqué de cada error, generador, turnos, puntos y tu OEE. Se ejecuta en Node |
| `js/carnet.js` | Niveles, medallas, aciertos por tipo y parte del día |
| `js/escena.js` | La línea animada: una simulación pequeña con llegadas, colas, máquinas y paradas |
| `js/dibujo.js` | Personajes, aguja, cascada de minutos y barras |
| `js/sonido.js` | Sonidos hechos con osciladores |
| `js/vista.js` | Las pantallas |
| `css/estilos.css` | Todo el aspecto |

Con teclado: `1` a `4` para responder, `P` para la pista, flechas para la aguja e `Intro` para seguir.

## Pruebas

    node --test tests/motor.test.js

Dieciséis pruebas sobre los 47 escenarios y miles de preguntas generadas: una sola respuesta correcta, cada error con su explicación, resultados recalculados por fuera, el mismo parte del día para todos, y puntos, medallas y tu OEE.
