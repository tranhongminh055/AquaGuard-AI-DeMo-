$ErrorActionPreference = "Stop"

$toolsDir = "g:\AquaGuard\tools"
$arduinoDataDir = "g:\AquaGuard\tools\arduino-data"

if (!(Test-Path $toolsDir)) { New-Item -ItemType Directory -Path $toolsDir | Out-Null }
if (!(Test-Path $arduinoDataDir)) { New-Item -ItemType Directory -Path $arduinoDataDir | Out-Null }

# Set environment variables to force arduino-cli to use G: drive instead of full C: drive
$env:ARDUINO_DATA_DIR = $arduinoDataDir
$env:ARDUINO_DOWNLOADS_DIR = "$arduinoDataDir\staging"
$env:ARDUINO_USER_DIR = "$arduinoDataDir\user"

$arduinoCli = "$toolsDir\arduino-cli.exe"

if (!(Test-Path $arduinoCli)) {
    Write-Host ">>> Dang tai arduino-cli..."
    Invoke-WebRequest -Uri "https://downloads.arduino.cc/arduino-cli/arduino-cli_latest_Windows_64bit.zip" -OutFile "$toolsDir\arduino-cli.zip"
    Write-Host ">>> Giai nen arduino-cli..."
    Expand-Archive -Path "$toolsDir\arduino-cli.zip" -DestinationPath "$toolsDir" -Force
}

Write-Host ">>> Cap nhat danh sach bo mach (core index) tren o G:..."
& $arduinoCli core update-index --additional-urls https://dl.espressif.com/dl/package_esp32_index.json

Write-Host ">>> Dang cai dat ESP32 core..."
& $arduinoCli core install esp32:esp32 --additional-urls https://dl.espressif.com/dl/package_esp32_index.json

Write-Host ">>> Cai dat thu vien PubSubClient va ArduinoJson..."
& $arduinoCli lib install PubSubClient ArduinoJson

Write-Host ">>> Dang bien dich (Compile) code ESP32..."
Set-Location "g:\AquaGuard\esp32_simulator"
& $arduinoCli compile --fqbn esp32:esp32:esp32 esp32_simulator.ino --output-dir build

Write-Host ">>> Hoan tat bien dich! File da duoc luu tai thu muc build."
