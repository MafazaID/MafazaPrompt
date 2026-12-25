@echo off
setlocal
title MafazaPrompt - Upload ke GitHub
cd /d "%~dp0"
set "LOG=%~dp0deploy.log"
if exist "%LOG%" del "%LOG%"
if exist "%ProgramFiles%\Git\cmd\git.exe" set "PATH=%PATH%;%ProgramFiles%\Git\cmd"

if not exist "package.json" goto :no_folder
if not exist "package-lock.json" goto :no_folder
if not exist ".github\workflows\deploy.yml" goto :no_folder
where git >nul 2>nul || goto :no_git

if not exist ".git" git init || goto :fail
git status >nul 2>&1 || git config --global --add safe.directory "%CD:\=/%"

:ask_name
git config user.name >nul 2>nul && goto :ask_email
set "GIT_NAME="
set /p "GIT_NAME=Nama Anda: "
if not defined GIT_NAME goto :ask_name
git config user.name "%GIT_NAME%"

:ask_email
git config user.email >nul 2>nul && goto :ask_url

:ask_url
set "REPO_URL=https://github.com/MafazaID/MafazaPrompt.git"
echo.
echo Tujuan upload: %REPO_URL%
git remote get-url origin >nul 2>nul && goto :set_url
git remote add origin "%REPO_URL%" || goto :fail
goto :url_done
:set_url
git remote set-url origin "%REPO_URL%" || goto :fail
:url_done

git add -A || goto :fail
git diff --cached --quiet && goto :committed
git commit -m "Update MafazaPrompt" || goto :fail
:committed
git branch -M main || goto :fail

echo.
echo Memeriksa repositori GitHub... (jika muncul jendela login, silakan login)
git ls-remote origin >"%LOG%" 2>&1 || goto :fail
git ls-remote --exit-code --heads origin main >nul 2>&1 || goto :push

echo Menggabungkan file yang sudah ada di GitHub...
git pull origin main --no-rebase --no-edit --allow-unrelated-histories -X ours >"%LOG%" 2>&1 || goto :fail

:push
echo Mengunggah...
git push -u origin main >"%LOG%" 2>&1 || goto :fail
type "%LOG%"
echo.
echo BERHASIL diunggah. Langkah terakhir di GitHub:
echo  1. Settings - Pages - Source: pilih "GitHub Actions"
echo  2. Tab Actions - buka proses terakhir - klik "Re-run all jobs"
echo     (proses pertama wajar gagal jika Pages belum diaktifkan)
goto :end

:no_folder
echo [GAGAL] File proyek tidak lengkap di folder ini.
echo Ekstrak ZIP dulu (klik kanan - Extract All), lalu jalankan .bat dari folder hasil ekstrak.
goto :end

:no_git
echo [GAGAL] Git belum terpasang. Unduh di https://git-scm.com/download/win
goto :end

:fail
echo.
echo [GAGAL] Pesan dari Git:
if exist "%LOG%" type "%LOG%"
echo.
echo Kirimkan foto layar ini atau isi file deploy.log untuk diperiksa.

:end
echo.
pause
