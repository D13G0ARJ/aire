<div align="center">

<img src="docs/banner.png" alt="Aire: give your disk some air" width="100%">

<br>

[![Download](https://img.shields.io/github/v/release/D13G0ARJ/aire?label=Download&style=for-the-badge&color=E8613C&logo=windows&logoColor=white)](https://github.com/D13G0ARJ/aire/releases/latest)
&nbsp;
![Windows 10 / 11](https://img.shields.io/badge/Windows-10%20%2F%2011-2B2A27?style=for-the-badge)
&nbsp;
![MIT license](https://img.shields.io/badge/license-MIT-2E9E7B?style=for-the-badge)

**Your disk is full and you have no idea where the space went?**<br>
Aire shows you in about a minute, sorted from biggest to smallest, and helps you free it up **without the risk of breaking anything**.

[**Download for Windows**](https://github.com/D13G0ARJ/aire/releases/latest) · [Español](README.md)

<sub>The app interface is in Spanish.</sub>

</div>

<br>

## Why

Disks fill up with things you never see: 60 GB games, old installers in Downloads, temp files nobody deletes, caches that keep growing. Windows tells you that you're *out of space*, but not **where** the space went.

Aire scans the whole drive and shows you a **visual map** where the biggest blocks take up the most space. From there you can free space with one click. Everything you remove goes to the **Recycle Bin**, and anything delicate (Windows, your programs, your keys, your code) is **locked**.

## What it does

| | |
|---|---|
| <img src="docs/screenshots/explorar.png" alt="Disk map"> | **🗺️ Disk map.** Each block is a folder. Click to drill down, with a sorted list, bars and percentages next to the map. |
| <img src="docs/screenshots/juegos.png" alt="Games folder"> | **🎮 Find the heavy stuff.** Games, videos and virtual machines, plus a hint on **how to remove them properly** (e.g. *"uninstall it from Steam"*). |
| <img src="docs/screenshots/grandes.png" alt="Largest files"> | **📦 Largest files.** The top 300 files on the whole drive and where they are. |
| <img src="docs/screenshots/limpieza.png" alt="Safe cleanup"> | **✨ Safe cleanup.** Temp files older than a day, browser caches (passwords, history and sessions untouched), crash dumps and dev caches. Programs recreate all of these on their own. |
| <img src="docs/screenshots/tipos.png" alt="By file type"> | **📊 By file type.** How much space your videos, photos, games, programs, archives and code take. |

## 🛡️ Safe mode, always on

<img src="docs/screenshots/protegido.png" alt="Claude's memory shows a lock: always protected" width="100%">

- **Nothing is deleted for good.** What you pick goes to the Recycle Bin, so you can restore it.
- **If an item doesn't fit in the Recycle Bin, Aire leaves it alone.** It checks how much room the bin has left first; if Windows would have to delete the item permanently, Aire warns you and does nothing.
- **Delicate items are locked 🔒:**
  - Windows, Program Files, ProgramData, boot and recovery files.
  - `pagefile.sys`, `hiberfil.sys` and other system files.
  - AppData, `.ssh`, `.gnupg`, `.docker`, `.vscode`.
  - `.git` folders, `.env` files and keys.
  - Docker, WSL and VM virtual disks, and MySQL data.
  - **Claude's data and memory.**
- **Git projects get a warning** before they're moved.
- **Your data never leaves your PC.** Scanning is 100% local. The only network access is the update check, which only queries this GitHub repository.

## ⚡ Fast

Aire reads the drive straight from the Windows API (`FindFirstFileExW`) without opening each file, and splits the work across several threads. A drive with **almost 5 million files** is scanned in **about a minute**.

## Install

1. Download **`Aire-Setup-x.y.z.exe`** from [Releases](https://github.com/D13G0ARJ/aire/releases/latest).
2. Run it and follow the installer.
3. If Windows shows *"Windows protected your PC"*, click **More info → Run anyway**. The app is new and isn't signed with a paid certificate, which is why that warning appears.

No admin rights needed. **Updates itself**: new versions download in the background and install when you close the app, or right away if you click **Actualizar**.

## Development

Built with **Electron** and **koffi**, which gives direct access to the Windows API. There's no bundler and no framework.

```bash
git clone https://github.com/D13G0ARJ/aire.git
cd aire
npm install
npm start        # run the app
npm run dist     # build the installer into dist/
npm run shots    # regenerate screenshots with demo data
```

## License

[MIT](LICENSE) © 2026 D13G0ARJ
