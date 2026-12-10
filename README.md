# Reino de Lobos — prototipo RTS

Proyecto organizado para abrir y desarrollar en Visual Studio Code.

## Ejecutar

1. Descomprime el ZIP.
2. Abre la carpeta `reino_de_lobos_proyecto` en Visual Studio Code.
3. Ejecuta `npm start` en la terminal.
4. Abre `http://localhost:5500` en el navegador.

También puedes abrir `index.html` directamente, aunque se recomienda usar el servidor local.

## Sistemas incluidos en esta versión

- Mapa lateral ampliado a 9.000 unidades, con minimapa de todo el terreno.
- Dos castillos por bando como distribución inicial para una futura partida 2 contra 2. Por ahora los dos castillos aliados pertenecen al mismo jugador; el enemigo funciona mediante oleadas/bot.
- Cuatro recursos: madera, oro, piedra y carne.
- Árboles, minas de oro, canteras de piedra y animales de caza.
- Cada nodo agotado reaparece en su ubicación original después de 40 segundos.
- Las órdenes de recolección permanecen activas si el nodo se agota: el aldeano espera y retoma el trabajo cuando el recurso reaparece (o busca otro nodo del mismo tipo).
- Los aldeanos recolectan al hacer clic derecho sobre un recurso y llevan lo obtenido al castillo, casa o almacén aliado más cercano.
- Casas que aumentan la capacidad de población.
- Almacenes que funcionan como puntos de depósito para los aldeanos.
- Castillo inicial simplificado, que entrena aldeanos y lanceros, y mejora a Edad II.
- En Edad I se pueden construir casas y almacenes; en Edad II se desbloquean cuartel, arquería y caballeriza.
- Cuartel: entrena infantería y lanceros. Arquería: entrena arqueros. Caballeriza: entrena caballería.
- Los edificios tienen representaciones visuales diferenciadas y requieren aldeanos para construirse.

## Controles

- Clic izquierdo: seleccionar unidades/edificios.
- Arrastrar: selección múltiple.
- Clic derecho: mover, atacar, recolectar o ayudar a construir.
- W/A/S/D o flechas: mover la cámara. Rueda del ratón: acercar/alejar.
- H: centrar cámara en el castillo aliado.
- Espacio: ir a la alerta de ataque.
- E: mejorar el castillo a Edad II cuando está seleccionado.
- Con aldeanos seleccionados: V casa, K almacén; en Edad II, F cuartel, G arquería, J caballeriza. También aparecen botones de construcción en la barra inferior.
- Esc o P: pausa/cancelar colocación.
- M: silenciar.

## Estado del multijugador

Esta versión sigue siendo una simulación local en un solo navegador. La distribución del mapa no equivale a cuatro jugadores humanos simultáneos. Para jugar por LAN habrá que implementar servidor/host, salas, asignación de cuatro plazas, sincronización de unidades/edificios/recursos, comandos de red y reconexión (por ejemplo, con WebSocket y un servidor local). Los bots actuales no equivalen todavía a compañeros conectados.

## Siguientes etapas

1. Completar economía, aldeanos, recolección y construcción.
2. Ampliar las edades, tecnologías y unidades militares.
3. Crear IA aliada y mejorar la IA enemiga.
4. Implementar cuatro plazas de juego y multijugador LAN.

## Organización del mapa (actualización)
El mapa distribuye los recursos en sectores reconocibles y equilibrados para ambos bandos:
- grupos compactos de árboles en zonas de bosque;
- depósitos de oro juntos y separados de las canteras de piedra;
- claros de caza con grupos de animales;
- espacios libres entre sectores para permitir construir y desplazarse;
- una zona neutral central con recursos disputables.
Los nodos agotados conservan su ubicación y se regeneran tras 40 segundos.


## Ajuste de mapa
- Territorio ampliado a 11.000 unidades de ancho.
- Aldea aliada reubicada arriba y cerca de la base principal, en el sector izquierdo.
- Más altura útil y bosques agrupados cerca de ambas aldeas.
- Se amplió la distribución de recursos manteniendo controles, sprites y mecánicas.

\n## Ajuste de distribución v2
- Los dos centros urbanos aliados quedan alineados verticalmente en el mismo sector izquierdo.
- El centro superior corresponde a la aldea aliada con aldeanos bot que comienzan recolectando.
- Se añadieron sectores de madera, oro, piedra y animales en la mitad superior y cerca de ambas bases.
- Los animales conservan sus sprites originales y ahora deambulan por un área pequeña alrededor de su punto de origen.

## Ajuste v3
- Aliado superior convertido en bot independiente (naranja): no se puede seleccionar ni controlar, usa solo sus edificios y su propia economía, entrena aldeanos y lanceros, construye casas y ataca al enemigo cuando reúne ejército.
- Atajos de unidades: Z mover, X atacar, C detener; entrenar: Q (aldeano/infante) y R (lancero).
- Menos recursos y un carril central libre para avanzar hacia el enemigo.
- Los animales caminan con rumbo natural, pastan y miran hacia donde van.

## Ajuste v4
- Árboles, oro, piedra y venados esparcidos y mezclados de forma pareja por todo el mapa; los minerales nunca quedan pegados entre sí.
- Los aldeanos matan al venado de un golpe y llevan toda su carne.
- Con un aldeano seleccionado, el recurso bajo el puntero (y el que están trabajando) se resalta con un aura: roja en venados, verde en árboles, dorada en oro y plateada en piedra.
- Las dos bases enemigas están separadas como tu base y la del aliado; las oleadas salen de ambas. Ganas al destruir todos los castillos enemigos.

## Ajuste v5
- Cámara: se puede llegar a todo el mapa (el borde inferior ya no queda tapado por el panel, ni el superior por la barra); zoom de 0,5× (se ve toda la altura del mapa) a 2×. También se mueve acercando el ratón a los bordes superior e inferior.
- El venado cae al suelo al primer golpe y queda como cadáver; el aldeano recoge 15 de carne por viaje y vuelve hasta 3 veces antes de que se agote.

## Ajuste v6
- Menú general al abrir el juego: modos de juego (Escaramuza, Supervivencia 10:00 y Práctica) y dificultad (Fácil, Normal, Difícil), con panel de controles. También hay menú de pausa (continuar, reiniciar, menú principal) y botón de menú principal al terminar la partida.
- La dificultad cambia el tamaño y la frecuencia de las oleadas, la vida de los enemigos y los recursos iniciales.
- Unidades rediseñadas por rol: aldeano (sombrero, bufanda del equipo), lancero, arquero (capucha verde), infante (espada y escudo), caballero y caballería (caballo blanco, manta y lanza del equipo).
- Edificios con más detalle y bandera del color del equipo: casa de paja con chimenea, cuartel de teja roja con armero, arquería verde con diana, caballeriza con cabeza de caballo y heno, almacén con cajas y sacos.
- Menos árboles (unos 650) y minerales (unos 100), siempre esparcidos y mezclados.

## Ajuste v7
- Corregido el congelamiento al seleccionar un aldeano (un error de dibujo detenía el bucle del juego; ahora el bucle no se detiene aunque haya un error).
- Panel inferior reorganizado: retrato, nombre y vida a la izquierda; tarjeta de estadísticas (ataque, armadura, antiarco, velocidad, alcance, visión, fuerte/débil contra); acciones en dos filas con la tecla en una insignia; minimapa a la derecha.
- Infantería con roles y ventajas: lancero (lanza), hoplita (lanza + escudo), espadachín (espada + escudo) y espadón (espada). Cada tipo hace más o menos daño según el rival y la armadura reduce el daño (las flechas usan la armadura antiarco). El cuartel entrena los cuatro (Q, R, E, T).
- Formaciones para varias unidades: Cuadro, Línea, Columna y Cuña (botones o tecla B). Los escudos van al frente y los arqueros detrás.
- Se puede construir en cualquier punto del mapa libre (la vista previa verde/roja sigue al ratón). Nueva torre defensiva (tecla T: 60 madera, 100 piedra) que dispara a los enemigos; el bot aliado también las construye.

## Ajuste v8
- HUD: todos los recursos (madera, oro, piedra, carne), población, edad y reloj en un solo recuadro de la barra superior, con sus iconos.
- Panel inferior en cuatro recuadros alineados: retrato con nombre y vida, estadísticas, acciones (7 columnas x 2 filas) y minimapa.
- Más caballería (se entrena en la caballeriza): explorador (Q), caballería (R), caballero (E), arquero a caballo (T) y catafracta (Y). La carne es parte del costo.
- Muros (N) y puertas (L): se encajan entre sí y con las torres y se colocan en cadena. Bloquean al enemigo, que los ataca; tus unidades rodean hacia una puerta tuya o, sin puerta, los cruzan tras un instante. Los arqueros pueden subir a muros, puertas y torres con clic derecho (hasta 3 por muro, 2 por puerta o torre), disparan con más alcance y reciben la mitad de daño; el botón "Desalojar" los baja.
- Render HD: el mundo se dibuja a 1280x720; sprites con luz desde arriba-izquierda, contorno, sombras proyectadas, terreno con manchas de luz, matas, flores y piedras, y viñeta.

## Ajuste v9 · diseño azul y dorado
- Se incorporó el diseño de las hojas (`imagnes.zip`): aldeano con sus poses (andar, talar, picar, construir, cargar leña, morir), infantería (espadachín, lancero, soldado de élite, lancero con escudo, general), arqueros de rango I a IV, caballería (jinete, caballero, caballero de élite, caballero con lanza, general de caballería) y edificios (Centro Urbano I/II/III, casas I/II/III, cuartel, caballería, arquería). Los recursos van incrustados en `js/assets.js`; el enemigo se ve en rojo y el aliado en naranja (se recolorea el azul del diseño).
- Edad III: el castillo se mejora de Edad I a II y de II a III (tecla E). El Centro Urbano y las casas cambian de aspecto con la edad; las unidades de élite (arquero maestro, generales) requieren Edad III.
- Muros libres: tecla N, clic en el inicio y clic o arrastra al final; la construcción es continua (cada clic sigue desde el último punto); Mayús fija ángulos de 45°; clic derecho o Esc termina. Los tramos se ven en perspectiva en cualquier dirección. La puerta (tecla L) convierte un tramo en puerta; tus unidades cruzan por ella y el enemigo no. Los arqueros suben a muros, puertas y torres con clic derecho.
- Torre y almacén rediseñados con el mismo estilo; interfaz en azul marino y dorado.
- Para instalar: reemplaza `index.html`, `js/game.js` y añade `js/assets.js`.
