# Adivina el OEE

Quiz de fábrica para el navegador: doce preguntas por turno sobre líneas de producción, cuellos de botella y OEE. Te dan los datos, tú dices dónde se atasca la línea, cuánto OEE tiene o qué arreglarías primero. Al responder sale la cuenta hecha, que es donde se aprende.

![Portada](capturas/portada.png)

**Jugar:** https://javiergonzalezmartinez.github.io/adivina-oee/

También funciona sin servidor: descarga el repositorio y abre `index.html`.

## De qué va

Cada ronda es una planta pequeña con sus números: estaciones, máquinas, tiempos por pieza, paradas, piezas hechas y rechazos. Cuatro opciones, una sola buena, y al elegir aparece la explicación con la operación hecha: `1 × 60 ÷ 4,5 = 13,3 piezas/h → es el cuello`.

Hay ocho tipos de pregunta:

| Tipo | Qué te pide |
|---|---|
| Cuello | Dónde está el cuello de botella de la línea |
| Cuello con paradas | Lo mismo, pero contando averías: el papel y el taller no señalan a la misma estación |
| Capacidad | Cuánto puede salir como mucho (y por qué no es la suma de las estaciones) |
| OEE | Calcular el OEE del turno a partir del parte |
| Factor | Qué factor del OEE se lleva la peor parte |
| Mejora | Qué arreglarías primero |
| Mito | Afirmaciones que suenan bien y no lo son |
| Little | Plazo y lotes dentro con L = λ × W |

## Qué hay dentro

- **25 escenarios** en tres dificultades, cuatro de cada una por turno.
- **Racha y niveles**: cada acierto seguido suma más; se sube de operario de turno a encargado de línea, técnico de procesos, jefe de producción y jefe de planta.
- **La cuenta siempre a la vista**: disponibilidad, rendimiento, calidad y OEE factor a factor, o la capacidad de cada estación al descubierto.
- **Tu mejor turno se guarda** en el navegador.

![Una ronda de línea](capturas/ronda.png)

![La cuenta al responder](capturas/cuenta.png)

![El informe de turno](capturas/informe.png)

## Cómo se juega

| | Móvil |
|---|---|
| Empezar | Botón «Empezar turno» |
| Responder | Tocar una de las cuatro opciones |
| Seguir | Botón «Siguiente» debajo de la cuenta |
| Otra partida | «Otro turno» al final del informe |

## De dónde salen los escenarios

Todos los escenarios son **ficticios**. No describen ninguna empresa, planta ni marca real, y los nombres de las plantas lo dicen: «Farmacéutica ficticia», «Automoción (ficticia)».

Los resultados de planta que aparecen en las preguntas de «mejora» y en algún mito salen de [line-sim](https://github.com/javiergonzalezmartinez/line-sim), el simulador de plantas ficticias del mismo autor: sus cinco modelos (farmacéutica, automoción, alimentación, detergentes y bicicletas) y las comprobaciones de `tests/test_plants.py`. Por ejemplo, en el modelo de automoción una segunda prensa, medio cambio de troquel y agrupar la misma pieza recortan cada uno unos 0,9 de los 2,6 días de plazo; en el de bicicletas una persona más por turno recorta 1,0 de 3,3 días y la máquina más cargada está al 23 %. Son cifras del modelo, no de una fábrica real.

## Lo que no hace

- No es un simulador: no calcula el OEE de tu planta ni estima nada a partir de tus datos.
- Los escenarios son fijos y escritos a mano; no se generan al azar.
- El OEE es el simplificado de tres factores (disponibilidad, rendimiento, calidad) sobre el tiempo del turno. No hay calendario de producción planificado, ni paradas menores, ni tiempos ideales por producto.
- Las preguntas de «mejora» enseñan el resultado del modelo, no un estudio de tu caso.

## Cómo está hecho

JavaScript sin bibliotecas, sin compilar y sin imágenes: el dibujo de la portada es un SVG escrito a mano y las estaciones se pintan con HTML y CSS. Lo único externo son dos tipos de letra de Google Fonts.

| Archivo | Qué hace |
|---|---|
| `js/datos.js` | Los 25 escenarios con sus números, textos, moralejas y opciones. Lo primero que tocar para añadir contenido |
| `js/motor.js` | Las cuentas: capacidades, OEE, ley de Little, opciones, puntuación y niveles. No toca la pantalla y se ejecuta en Node |
| `js/vista.js` | Portada, rondas, cuenta y informe |
| `css/estilos.css` | Todo el aspecto: tarjetas, línea de producción animada, fichas de datos |

## Pruebas

    node --test tests/motor.test.js

Trece pruebas: que cada escenario tenga una sola respuesta correcta y su cuenta, que la respuesta marcada sea la que dice el escenario, que el cuello sea la estación de menos capacidad, que el OEE recalculado por fuera coincida, que Little vaya en los dos sentidos, y que el turno, la racha y los niveles cuadren.
