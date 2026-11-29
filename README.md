# Aisle Relay

An isometric warehouse simulator in English and Russian. Check in with security, trade your staff pass for a scanner at Receiving, and choose to stock carts or pick orders. Each game day assigns 10–30 carts or boxes. Earn coins for each correct item scan as your experience raises your pay. Three warehouses share one wallet and keep separate shift progress.

## Play on Windows

Download `Aisle-Relay-Windows-x64.zip` from the repository’s Releases page. Extract the entire ZIP and launch **Aisle Relay.exe**. The game opens in its own window, uses local game files, and saves progress on this PC. Requires 64-bit Windows 10 or 11, .NET Framework 4.8 or later, and [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/).

The game opens full screen with a collapsible scanner dock. Its tabs show the assignment, log, stats, warehouses, and settings. On Windows, press F11 to toggle full screen. Hold WASD or the arrow keys to move, or click the warehouse map. Hold Q or R or drag across the map to turn in place. Press E or use the scanner button to route, scan, pack, and ship.

Open the scanner’s Settings tab to switch between English and Russian. The language is saved independently of shift progress.

## Build from source

On 64-bit Windows, run `./desktop/build.ps1` from PowerShell. The script downloads a pinned WebView2 SDK from NuGet, verifies its checksum, and packages the app under `dist/`.

The browser edition lives in `game/`. Serve that folder with a static server or open `game/index.html` to play. The Windows launcher reuses the same game files.
