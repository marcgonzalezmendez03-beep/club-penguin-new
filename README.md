# Club Penguin New — Demo multijugador

Proyecto independiente con personajes y escenarios originales, no afiliado a Disney. El nombre es provisional y debe revisarse antes de publicar.

## Incluido
- Tres salas: Plaza Nevada, Café Copo y Playa Polar.
- Pingüinos originales dibujados con Canvas, nombre temporal y seis colores.
- Movimiento con clic/toque, chat básico y multijugador en tiempo real mediante WebSockets.
- Web responsive en español.

## Ejecutar

Requiere Node.js 20 o superior.

```bash
npm install
npm start
```

Abre http://localhost:3000 en dos pestañas para probar el multijugador. El puerto puede configurarse con la variable `PORT` y `/health` es el endpoint de estado.

## Alojamiento

Se requiere hosting que ejecute Node.js y soporte WebSockets. Un hosting exclusivamente estático no es suficiente. Usa `npm install` y `npm start`.

## Limitaciones

Esta demo no incluye todavía cuentas, base de datos, inventarios, monedas, iglús, mascotas, minijuegos ni panel de administrador. Los jugadores se guardan solo en memoria, sin persistencia. El chat no cuenta con moderación real: **no abrir al público ni a menores sin protección, moderación y seguridad adicionales**. Una única instancia de servidor por ahora.
