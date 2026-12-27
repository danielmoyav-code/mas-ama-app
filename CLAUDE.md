# EMPAM a domicilio

- App web para que un kinesiólogo aplique el EMPAM en visita domiciliaria. La usa solo Daniel.
- Debe funcionar en celular, sin señal, y en computador.
- Orden fijo: EMP y mini entrevista, EFAM A, y EFAM B solo si EFAM A da 43 puntos o más. Con 42 o menos se avisa y termina.
- Los puntajes salen del manual MINSAL. No cambies cortes sin citar la fuente. En el Minimental se invierten números, nunca se resta.
- La app sugiere la clasificación. El profesional la confirma.
- Datos: cifrados en el equipo, máximo 48 horas. En Drive, 48 horas. Después quedan solo nombre, RUT y teléfono.
- Nunca escribas claves, direcciones de servidor ni datos de pacientes en el código. Prueba siempre con personas inventadas.
- Un cambio está listo cuando pasan `node test/pauta.test.js` y `node test/servidor.test.js`.
