// Edit this file to change where the download button points.
//
// - VPS / Docker: put the zip in website/downloads/ (mounted into the container)
//   and keep downloadUrl as "downloads/<file>.zip".
// - GitHub Pages: Pages can't host files over 100 MB, so upload the zip to a
//   GitHub Release and paste the asset URL here, e.g.
//   "https://github.com/<user>/<repo>/releases/download/v0.1.0/Oberon-Windows.zip"
window.OBERON_CONFIG = {
  downloadUrl: "https://github.com/nikita-pasternatskyi/oberon-website/releases/download/Build/FellowShipBuild-Mono.zip",
  version: "DEV-BUILD-0.0.1",
  platform: "Windows 10 / 11 · 64-bit",
  size: "~390 MB",
  requirements: [
    "DirectX 12 capable GPU",
    "Keyboard & mouse or gamepad",
    "Unzip and run oberon-unity-project.exe",
  ],
};
