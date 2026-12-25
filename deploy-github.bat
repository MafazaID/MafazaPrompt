@echo off
setlocal
title MafazaPrompt - Pasang ke GitHub Pages
cd /d "%~dp0"
set "REPO=MafazaID/MafazaPrompt"
set "SITE=https://mafazaid.github.io/MafazaPrompt/"
set "PATH=%PATH%;%ProgramFiles%\Git\cmd;%ProgramFiles%\GitHub CLI"

if not exist "package-lock.json" goto :no_folder
if not exist ".github\workflows\deploy.yml" goto :no_folder

echo [1/6] Memeriksa alat...
where git >nul 2>nul || winget install --id Git.Git -e --accept-source-agreements --accept-package-agreements
where gh >nul 2>nul || winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements
where git >nul 2>nul || goto :no_tool
where gh >nul 2>nul || goto :no_tool

echo [2/6] Login GitHub. Salin kode yang muncul, tekan Enter, lalu tempel di browser.
gh auth status -h github.com >nul 2>&1 || gh auth login -h github.com -p https -w -s workflow || goto :fail
gh auth status -h github.com 2>&1 | findstr /c:"workflow" >nul || gh auth refresh -h github.com -s workflow || goto :fail
gh auth setup-git || goto :fail

echo [3/6] Menyiapkan repositori %REPO%...
gh repo view %REPO% >nul 2>&1 || gh repo create %REPO% --public || goto :fail
if not exist ".git" git init || goto :fail
git status >nul 2>&1 || git config --global --add safe.directory "%CD:\=/%"
git config user.name >nul 2>nul && goto :have_name
for /f "delims=" %%A in ('gh api user --jq .login') do git config user.name "%%A"
:have_name
git config user.email >nul 2>nul && goto :have_email
for /f "delims=" %%A in ('gh api user --jq .id') do set "GH_ID=%%A"
for /f "delims=" %%A in ('gh api user --jq .login') do git config user.email "%GH_ID%+%%A@users.noreply.github.com"
:have_email
git remote get-url origin >nul 2>nul || git remote add origin https://github.com/%REPO%.git
git remote set-url origin https://github.com/%REPO%.git || goto :fail

echo [4/6] Mengunggah file...
git add -A || goto :fail
git diff --cached --quiet && goto :committed
git commit -m "Update MafazaPrompt" || goto :fail
:committed
git branch -M main || goto :fail
git ls-remote origin >nul || goto :fail
git ls-remote --exit-code --heads origin main >nul 2>&1 || goto :push
git pull origin main --no-rebase --no-edit --allow-unrelated-histories -X ours || goto :fail
:push
git push -u origin main || goto :fail

echo [5/6] Mengaktifkan GitHub Pages...
gh api -X POST repos/%REPO%/pages -f build_type=workflow >nul 2>&1 || gh api -X PUT repos/%REPO%/pages -f build_type=workflow || goto :fail_pages

echo [6/6] Menjalankan deploy, mohon tunggu 1-3 menit...
gh workflow run deploy.yml -R %REPO% --ref main || goto :fail
timeout /t 15 /nobreak >nul
set "RUN_ID="
for /f "delims=" %%A in ('gh run list -R %REPO% --workflow deploy.yml --event workflow_dispatch --limit 1 --json databaseId --jq ".[0].databaseId"') do set "RUN_ID=%%A"
if not defined RUN_ID goto :check_web
gh run watch %RUN_ID% -R %REPO% --exit-status || goto :check_web
echo.
echo BERHASIL. Website Anda: %SITE%
start "" "%SITE%"
goto :end

:check_web
echo Deploy belum berhasil dipastikan. Periksa halaman Actions yang terbuka.
start "" https://github.com/%REPO%/actions
goto :end

:fail_pages
echo [GAGAL] Pages tidak bisa diaktifkan. Repositori harus Public pada akun gratis,
echo dan akun yang login harus admin repositori.
start "" https://github.com/%REPO%/settings/pages
goto :end

:no_folder
echo [GAGAL] Ekstrak ZIP dulu dengan Extract All, lalu jalankan .bat dari folder hasilnya.
goto :end

:no_tool
echo [GAGAL] Git atau GitHub CLI belum siap. Tutup jendela ini lalu jalankan lagi.
echo Jika tetap gagal, pasang dari https://git-scm.com dan https://cli.github.com
goto :end

:fail
echo.
echo [GAGAL] Kirim foto layar ini untuk diperiksa.

:end
echo.
pause
