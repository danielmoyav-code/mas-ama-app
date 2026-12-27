# Instalar el servidor con clave de acceso

1. En Apps Script, pega el nuevo `Code.gs` y guarda.
2. Ejecuta `crearClaves`. Copia CLAVE_APP y CLAVE_ADMIN desde el registro de ejecución y guárdalas en un lugar seguro.
3. Archiva la implementación antigua: Implementar > Administrar implementaciones.
4. Crea otra: Implementar > Nueva implementación > Aplicación web, ejecutar como "Yo", acceso "Cualquier persona". Sin la clave no entrega datos.
5. Publica la app (une la rama `clave-de-acceso` a `main`).
6. Cada kinesiólogo ingresa una vez con la dirección nueva, CLAVE_APP y un PIN propio.

Para cambiar las claves, ejecuta `crearClaves` otra vez y repite el paso 6.

---

# MAS AMA PWA — Instrucciones de instalación

## ¿Qué es esto?
Una aplicación web progresiva (PWA) para gestionar el programa MAS AMA.
Funciona en Android desde Chrome, se instala como app y trabaja sin internet.

---

## PASO 1: Subir a Vercel (5 minutos, gratis)

1. Ve a **vercel.com** desde tu computador
2. Crea una cuenta gratis con Google
3. En el panel, haz clic en **"Add New → Project"**
4. Elige **"Browse"** y selecciona la carpeta **mas-ama-app** (esta carpeta)
5. Sin cambiar nada, haz clic en **"Deploy"**
6. Vercel te dará una URL como: `https://mas-ama-abc123.vercel.app`

¡Listo! La app ya está en internet.

---

## PASO 2: Instalar en Android

1. Abre Chrome en tu celular Android
2. Ve a la URL que te dio Vercel (ej: `https://mas-ama-abc123.vercel.app`)
3. Chrome mostrará un banner: **"Agregar a pantalla de inicio"** → toca "Agregar"
4. Si no aparece el banner: toca los 3 puntos (⋮) → "Agregar a pantalla de inicio"
5. La app aparecerá en tu inicio como cualquier otra aplicación 🎉

---

## PASO 3: Importar el Maestro

1. Descarga **MAESTRO_MAS_AMA_PRO_2026.xlsx** a tu celular
   (desde Drive, WhatsApp o correo)
2. Abre la app MAS AMA
3. Ve a **⚙️ Config** (menú inferior)
4. Toca **"Seleccionar archivo"** y elige el Excel
5. La app importará y guardará todos los pacientes localmente
6. ¡Ya puedes trabajar sin internet!

---

## USO DIARIO

### Pasar lista en el taller:
1. Toca **📋 Lista** en el menú
2. Selecciona tu taller
3. Selecciona la fecha
4. Marca cada paciente con ✅ Presente o ❌ Ausente
5. Toca **💾 Guardar Lista**

### Ver información de un paciente:
1. Toca **👥 Pacientes** en el menú
2. Busca por nombre o RUT
3. Toca el paciente para ver su ficha completa
4. Desde la ficha puedes editar datos clínicos

### Ver alertas EMPAM:
1. Toca **🚨 Alertas** en el menú
2. Verás pacientes con EMPAM vencido, próximo a vencer o pendiente

### Exportar Excel actualizado:
1. Toca **📤** (ícono arriba a la derecha)
2. Selecciona el mes
3. Toca **"Exportar Excel Completo"**
4. Se descargará un .xlsx con 3 hojas:
   - MAESTRO (todos los pacientes)
   - ASISTENCIA del mes
   - ALERTAS

---

## Actualizar los datos

Cuando tengas una nueva versión del Maestro:
1. Ve a **⚙️ Config**
2. Importa el nuevo archivo Excel
3. Los datos se actualizan automáticamente

---

## NUEVAS FEATURES — Mayo 2026

### 🔍 Modo accesibilidad
Para adultos mayores o usuarios con problemas de vista:
1. Ve a **⚙️ Config** → pestaña "General"
2. Toca **🔍 Activar modo accesible**
3. Tipografía y contraste se aumentan automáticamente
4. Toca de nuevo para volver al modo normal

### ☁️ Respaldo a Drive
Protege contra pérdida del celular:
1. Ve a **⚙️ Config** → pestaña "General"
2. Toca **☁️ Crear respaldo ahora**
3. Se guarda en tu Drive en la carpeta **MAS_AMA_Backups**
4. Se mantienen los últimos 30 respaldos automáticamente

### 📜 Registro de eventos (Audit log)
Trazabilidad de todo lo que pasa en la app:
1. Ve a **⚙️ Config** → pestaña "General" → **📜 Registro de eventos**
2. Toca "Ver últimos 30 eventos"
3. Muestra: logins, registros de pacientes, importaciones, backups, etc.

### 🔔 Notificaciones push (requiere configuración)
Para recibir avisos automáticos de EMPAM vencidos:
1. Daniel genera las claves VAPID: ejecuta en su PC `npx web-push generate-vapid-keys`
2. Copia la **clave pública** a `app.js` línea ~270 (`VAPID_PUBLIC_KEY`)
3. Guarda la **clave privada** en Apps Script: Configuración → Propiedades del script → `VAPID_PRIVATE`
4. Crea trigger diario en GAS: Editor → Activadores → Add Trigger
   - Función: `notifyEmpamProximos`
   - Source: Time-driven · Day timer · 8am-9am

### 📊 Generación REM PDF automática
1. Abre el editor de Apps Script (Code.gs)
2. Selecciona la función `generarREMMesActual` del dropdown
3. Toca ▶ Ejecutar
4. El PDF queda en Drive → carpeta **MAS_AMA_REM**

---

## Soporte
Generado con Claude Pro — Anthropic
Programa MAS AMA · CESFAM Félix de Amesti · 2026

Para soporte técnico, escribe a daniel.moyav@gmail.com
