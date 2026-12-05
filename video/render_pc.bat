@echo off
rem Sketchware AI v2.1.8 teaser - full master render on a Windows PC.
rem Needs Node.js 18+ (nodejs.org). Remotion downloads its own Chrome headless shell and ships ffmpeg.
rem Output: out\Sketchware_AI_v2.1.8_teaser_master.mp4 (35 s, 1920x1080, 60 fps, -14 LUFS) + out\sfx-only.wav
rem Optional: set SHORTS=1 before running to also render the 9:16 version.
setlocal
cd /d "%~dp0"
if not exist node_modules call npm ci || goto :fail
if not exist out mkdir out
call npm run -s check:text || goto :fail
call npx tsc --noEmit || goto :fail
call npx remotion render Teaser out\teaser_master_raw.mkv --audio-codec=pcm-16 || goto :fail
call node scripts\finish.mjs out\teaser_master_raw.mkv out\Sketchware_AI_v2.1.8_teaser_master.mp4 || goto :fail
call npx remotion render Teaser out\sfx-only.wav --codec=wav --props=props\sfx-stem.json || goto :fail
if "%SHORTS%"=="1" (
  call npx remotion render Shorts out\shorts_raw.mkv --audio-codec=pcm-16 || goto :fail
  call node scripts\finish.mjs out\shorts_raw.mkv out\Sketchware_AI_v2.1.8_teaser_shorts.mp4 || goto :fail
)
echo.
echo Done. Files are in the out folder.
dir out
pause
exit /b 0
:fail
echo Render stopped with an error (see the lines above).
pause
exit /b 1
