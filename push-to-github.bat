@echo off
echo ========================================
echo   NoteVault - GitHub Push Script
echo ========================================
echo.

cd /d "%~dp0"

echo [1/6] Initializing Git repository...
git init

echo [2/6] Configuring Git user...
git config user.email "contact.dhanyak@gmail.com"
git config user.name "dhaniyakula168"

echo [3/6] Adding all files...
git add .

echo [4/6] Creating commit...
git commit -m "Initial commit: NoteVault - Professional Notes Management System"

echo [5/6] Setting up remote repository...
git branch -M main
git remote add origin https://github.com/dhaniyakula168/NoteVault.git

echo [6/6] Pushing to GitHub...
echo.
echo IMPORTANT: When prompted for password, use a Personal Access Token
echo NOT your GitHub password!
echo.
echo Get token from: https://github.com/settings/tokens
echo.
git push -u origin main

echo.
echo ========================================
echo   Push Complete!
echo ========================================
pause
