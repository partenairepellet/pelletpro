# PelletPro — Guide de démarrage

## Identifiants par défaut
- **Email :** leribri@pelletpro.fr
- **Mot de passe :** 7410
- **Rôle :** Administrateur

---

## Prérequis à installer (une seule fois)

### 1. Installer PostgreSQL
Télécharger et installer depuis : https://www.postgresql.org/download/windows/
- Choisir la version 16
- Retenir le mot de passe superuser (ex: `postgres`)
- Port par défaut : 5432

### 2. Créer la base de données
Après l'installation, ouvrir **pgAdmin** ou **psql** et exécuter :

```sql
CREATE USER pellet WITH PASSWORD 'pellet_dev_2025';
CREATE DATABASE pelletpro OWNER pellet;
GRANT ALL PRIVILEGES ON DATABASE pelletpro TO pellet;
```

---

## Démarrage

### Backend (API)

```powershell
cd C:\Users\Brian\Pelletpro\backend
npm run migrate    # Crée les tables (une seule fois)
npm run seed       # Insère les données de test (une seule fois)
npm run dev        # Lance le serveur API sur http://localhost:3001
```

### Frontend (Interface)

```powershell
cd C:\Users\Brian\Pelletpro\frontend
npm run dev        # Lance l'interface sur http://localhost:5173
```

Ouvrir : **http://localhost:5173**

---

## Structure de l'application

| Section | URL | Description |
|---------|-----|-------------|
| Tableau de bord | / | KPIs et graphiques |
| Catalogue | /products | Gestion produits + SKU + marge |
| Clients | /clients | CRM + fiches + commentaires |
| Factures | /invoices | Création + suivi + statuts |
| Devis | /quotes | Création + conversion en facture |
| Statistiques | /stats | Graphiques analytiques |
| Utilisateurs | /users | Gestion comptes (admin seulement) |

---

## Gestion des utilisateurs (admin)

En tant qu'administrateur (Leribri), vous pouvez depuis **⚙️ Utilisateurs** :
- Créer de nouveaux utilisateurs
- Modifier leur nom, email, mot de passe, rôle
- Supprimer des comptes

Les rôles disponibles :
- **admin** : accès complet + gestion des utilisateurs
- **user** : accès à toutes les fonctions sauf la gestion des utilisateurs

---

## Alternatives à PostgreSQL (si besoin)

### Option avec Docker Desktop
Installer Docker Desktop : https://www.docker.com/products/docker-desktop/

Puis lancer :
```powershell
cd C:\Users\Brian\Pelletpro
docker-compose up -d db
```

### Option avec Supabase (cloud, gratuit)
1. Créer un compte sur https://supabase.com
2. Créer un projet
3. Copier la "Connection string" dans backend/.env comme DATABASE_URL
