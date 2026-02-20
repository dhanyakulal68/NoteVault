@echo off
echo ============================================
echo   PUSHING TO GITHUB
echo ============================================
echo.
echo Repository: https://github.com/dhanyakulal68/NoteVault
echo.
echo When prompted:
echo   Username: dhanyakulal68
echo   Password: Use Personal Access Token (NOT your password)
echo.
echo Get token here: https://github.com/settings/tokens
echo   - Click "Generate new token (classic)"
echo   - Check "repo" checkbox
echo   - Generate and copy the token
echo.
pause
echo.
echo Pushing...
git push -u origin main
echo.
echo ============================================
echo   DONE! Check: https://dhanyakulal68.github.io/NoteVault/
echo ============================================
pause
