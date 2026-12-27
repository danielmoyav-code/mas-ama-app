# Instalar el servidor de EMPAM (una vez, desde un computador)

1. Entra a script.google.com y crea un proyecto llamado "Servidor EMPAM".
2. En Configuración del proyecto, activa "Mostrar el archivo de manifiesto appsscript.json".
3. Pega `servidor/Codigo.gs` en Código.gs y `servidor/appsscript.json` en appsscript.json. Guarda.
4. Elige la función `instalar`, pulsa Ejecutar y acepta los permisos. Se crean la carpeta Empam, el registro y el borrado automático. El registro de ejecución muestra tu código de vinculación.
5. Implementar > Nueva implementación > Aplicación web. Ejecutar como "Yo", acceso "Cualquier persona". Copia la dirección que termina en /exec.
6. En la app: Ajustes > pega la dirección y el código > Vincular.

El código sirve una vez y vence en 60 minutos. Para otro equipo, ejecuta `nuevoCodigo`. Si pierdes el celular, ejecuta `desvincularEquipos`.
