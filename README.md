<div align="center">

<img src="docs/banner.png" alt="Aire: dale aire a tu disco" width="100%">

<br>

[![Descargar](https://img.shields.io/github/v/release/D13G0ARJ/aire?label=Descargar&style=for-the-badge&color=E8613C&logo=windows&logoColor=white)](https://github.com/D13G0ARJ/aire/releases/latest)
&nbsp;
![Windows 10 / 11](https://img.shields.io/badge/Windows-10%20%2F%2011-2B2A27?style=for-the-badge)
&nbsp;
![Licencia MIT](https://img.shields.io/badge/licencia-MIT-2E9E7B?style=for-the-badge)

**¿Tu disco está lleno y no sabes en qué se fue el espacio?**<br>
Aire te lo enseña en un minuto, ordenado de mayor a menor, y te ayuda a liberarlo **sin riesgo de romper nada**.

[**Descargar para Windows**](https://github.com/D13G0ARJ/aire/releases/latest) · [English](README.en.md)

</div>

<br>

## Por qué

El disco se llena de cosas que no se ven: juegos de 60 GB, instaladores viejos en Descargas, temporales que nadie borra, cachés que crecen sin parar… Windows solo te dice que *no hay espacio*, pero no te dice **dónde** está.

Aire revisa el disco completo, te muestra un **mapa visual** donde los bloques más grandes son lo que más ocupa y te deja liberar espacio con un clic. Todo lo que borras va a la **Papelera**, y lo delicado (Windows, tus programas, tus llaves, tu código) está **bloqueado**.

<br>

## Lo que hace

<table>
<tr>
<td width="50%" valign="top">

### 🗺️ Mapa de tu disco
Cada bloque es una carpeta: cuanto más grande el bloque, más espacio ocupa. Haz clic para entrar y sigue bajando hasta encontrar al culpable. Al lado tienes la lista ordenada con barras y porcentajes.

</td>
<td width="50%"><img src="docs/screenshots/explorar.png" alt="Mapa del disco C: con Users, Program Files y Windows"></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/juegos.png" alt="Carpeta de juegos de Steam ordenada por tamaño"></td>
<td width="50%" valign="top">

### 🎮 Encuentra lo que más pesa
Juegos, videos, máquinas virtuales… Aire te dice cuánto ocupa cada uno y, cuando conviene, **cómo quitarlo bien** (por ejemplo: *"desinstálalo desde Steam"*), en lugar de borrar carpetas a mano.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📦 Archivos más grandes
Los 300 archivos que más pesan de todo el disco, con la carpeta donde están. Ahí suelen aparecer ISOs olvidadas, respaldos del celular o videos que ya no necesitas.

</td>
<td width="50%"><img src="docs/screenshots/grandes.png" alt="Lista de los archivos más grandes"></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/limpieza.png" alt="Limpieza segura de temporales y cachés"></td>
<td width="50%" valign="top">

### ✨ Limpieza segura
Temporales con más de un día, caché de navegadores (sin tocar contraseñas, historial ni sesiones), reportes de errores y cachés de programación. Son cosas que los programas **vuelven a crear solos**. Verás cuánto liberas antes de confirmar.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📊 Por tipo de archivo
Cuánto ocupan tus videos, fotos, juegos, programas, comprimidos, documentos y código, de un vistazo.

</td>
<td width="50%"><img src="docs/screenshots/tipos.png" alt="Espacio ocupado por tipo de archivo"></td>
</tr>
</table>

<br>

## 🛡️ Modo seguro, siempre activo

<img src="docs/screenshots/protegido.png" alt="La memoria de Claude aparece con candado: protegida siempre" width="100%">

Aire está pensado para que **no puedas romper tu PC por accidente**:

- **Nada se borra para siempre.** Lo que eliges va a la Papelera de reciclaje y lo puedes restaurar cuando quieras.
- **Si algo no cabe en la Papelera, no se toca.** Antes de mover algo, Aire mira cuánto espacio le queda a la Papelera; si Windows tuviera que borrarlo definitivamente, te avisa y no lo hace.
- **Lo delicado tiene candado 🔒:**
  - Windows, Archivos de programa, ProgramData y los archivos de arranque y recuperación.
  - `pagefile.sys`, `hiberfil.sys` y los demás archivos del sistema.
  - AppData, los ajustes de tus programas, `.ssh`, `.gnupg`, `.docker` y `.vscode`.
  - Carpetas `.git`, archivos `.env` y llaves (`.pem`, `.key`, `.keystore`).
  - Discos virtuales de Docker, WSL y máquinas virtuales (`.vhdx`, `.vmdk`…) y bases de datos MySQL.
  - **Los datos y la memoria de Claude** (`.claude`, Claude Desktop, la extensión de VS Code).
- **Si una carpeta es un proyecto con git, te avisa** antes de moverla, para que revises que esté subido.
- **Tus datos no salen de tu PC.** El análisis es 100 % local. Lo único que se conecta a internet es la búsqueda de actualizaciones, que solo consulta este repositorio de GitHub.

<br>

## ⚡ Rápido de verdad

Aire lee el disco directamente con la API de Windows (`FindFirstFileExW`), sin abrir cada archivo, y reparte el trabajo entre varios hilos en paralelo. Un disco con **casi 5 millones de archivos** se analiza en **alrededor de un minuto**.

<br>

## Instalación

1. Descarga **`Aire-Setup-x.y.z.exe`** desde [Releases](https://github.com/D13G0ARJ/aire/releases/latest).
2. Ábrelo y sigue el asistente. Puedes elegir la carpeta donde se instala.
3. Si Windows muestra *"Windows protegió su PC"*, pulsa **Más información → Ejecutar de todas formas**. Ese aviso sale porque la app es nueva y no tiene firma de pago; no es por nada que haga.

No necesita permisos de administrador. **Se actualiza sola**: cuando sale una versión nueva, la descarga en segundo plano y la instala al cerrar la app, o al momento si pulsas **Actualizar**.

<br>

## Preguntas frecuentes

<details>
<summary><b>¿Puedo borrar un juego o un programa desde Aire?</b></summary>
<br>
No, y es a propósito: si borras la carpeta de un programa a mano, quedan restos y el programa se rompe. Aire te muestra cuánto ocupa y te manda a <b>Desinstalar programas</b> o al launcher (Steam, Epic, Xbox) para quitarlo bien.
</details>

<details>
<summary><b>¿Por qué algunas carpetas tienen candado?</b></summary>
<br>
Porque borrarlas podría dañar Windows, un programa o tus datos. Pasa el ratón por encima del candado y verás el motivo. Igual puedes entrar a esas carpetas para ver qué tienen dentro.
</details>

<details>
<summary><b>¿Qué pasa con las actualizaciones viejas de Windows?</b></summary>
<br>
En <b>Limpieza segura → Herramientas de Windows</b> tienes un acceso directo al <b>Liberador de espacio</b> de Windows, que es la forma correcta de borrarlas.
</details>

<details>
<summary><b>¿Por qué el total puede ser mayor que lo ocupado en el disco?</b></summary>
<br>
Windows guarda algunos archivos del sistema (por ejemplo, en <code>WinSxS</code>) como enlaces que se cuentan en varios sitios, pero ocupan espacio una sola vez.
</details>

<br>

## Desarrollo

Hecho con **Electron** y **koffi**, que da acceso directo a la API de Windows. No usa bundler ni framework.

```bash
git clone https://github.com/D13G0ARJ/aire.git
cd aire
npm install
npm start           # abre la app
npm run dist        # crea el instalador en dist/
```

| Carpeta | Qué hay |
|---|---|
| `src/scanner.js` | Escáner paralelo (workers + `FindFirstFileExW`) |
| `src/protect.js` | Reglas de lo que nunca se puede borrar |
| `src/win32.js` | Papelera de reciclaje (mover, consultar, vaciar) |
| `src/cleanup.js` | Limpieza segura de temporales y cachés |
| `renderer/` | Interfaz (HTML, CSS y JS sin dependencias) |

Para regenerar las capturas con datos de demostración:

```bash
npm run shots       # docs/screenshots/*.png
npm run banner      # docs/banner.png
```

<br>

## Licencia

[MIT](LICENSE) © 2026 D13G0ARJ
