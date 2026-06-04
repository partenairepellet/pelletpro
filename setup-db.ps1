# Script de configuration de la base de données PostgreSQL
# Exécuter dans PowerShell APRES avoir installé PostgreSQL

param(
    [string]$PgPassword = "postgres",
    [string]$PgPort = "5432"
)

Write-Host "=== Configuration base de données PelletPro ===" -ForegroundColor Cyan

# Rechercher psql
$psqlPaths = @(
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe",
    "C:\Program Files\PostgreSQL\14\bin\psql.exe"
)
$psql = $psqlPaths | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $psql) {
    Write-Host "ERREUR: PostgreSQL non trouvé. Installez-le depuis https://postgresql.org/download/windows/" -ForegroundColor Red
    exit 1
}

Write-Host "PostgreSQL trouvé : $psql" -ForegroundColor Green

$env:PGPASSWORD = $PgPassword

# Créer utilisateur et base
$sql = @"
DO `$`$ BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'pellet') THEN
    CREATE USER pellet WITH PASSWORD 'pellet_dev_2025';
  END IF;
END `$`$;
"@

& $psql -U postgres -p $PgPort -c $sql 2>&1

& $psql -U postgres -p $PgPort -tc "SELECT 1 FROM pg_database WHERE datname='pelletpro'" |
    ForEach-Object {
        if ($_ -notmatch "1") {
            & $psql -U postgres -p $PgPort -c "CREATE DATABASE pelletpro OWNER pellet;"
        }
    }

& $psql -U postgres -p $PgPort -c "GRANT ALL PRIVILEGES ON DATABASE pelletpro TO pellet;" 2>&1

Write-Host ""
Write-Host "Base de données configurée !" -ForegroundColor Green
Write-Host ""
Write-Host "Prochaines étapes :" -ForegroundColor Yellow
Write-Host "  cd backend"
Write-Host "  npm run migrate    # Crée les tables"
Write-Host "  npm run seed       # Insère les données de test"
Write-Host "  npm run dev        # Lance l'API"
Write-Host ""
Write-Host "Dans un autre terminal :"
Write-Host "  cd frontend"
Write-Host "  npm run dev        # Lance l'interface"
Write-Host ""
Write-Host "Ouvrir : http://localhost:5173"
Write-Host "Login  : leribri@pelletpro.fr / 7410"
