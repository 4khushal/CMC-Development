@echo off
echo Setting up Git repository for Carlsbad CRM...

REM Check if Git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Git is not installed. Please install Git from https://git-scm.com/download/win
    echo Then run this script again.
    pause
    exit /b 1
)

echo Git is installed. Setting up repository...

REM Initialize Git repository
git init

REM Add all files
git add .

REM Create initial commit
git commit -m "Initial commit: Optimized CRM application with performance improvements

- Added React Query for efficient data fetching
- Implemented memoized components for better performance  
- Created optimized dashboard API endpoint
- Added error boundaries for better error handling
- Implemented lazy loading for heavy components
- Removed console logs and unused imports
- Fixed TypeScript errors in core application files
- Added performance monitoring for development"

echo.
echo Repository initialized successfully!
echo.
echo Next steps:
echo 1. Go to https://github.com/new
echo 2. Create a new repository named "carlsbad-crm"
echo 3. Copy the repository URL
echo 4. Run these commands:
echo    git remote add origin YOUR_REPOSITORY_URL
echo    git branch -M main
echo    git push -u origin main
echo.
pause
