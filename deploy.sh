#!/bin/bash

# ==========================================================================
# SCRIPT DE DESPLIEGUE ZERO-TOUCH PARA EDIFICACIONES Y SUMINISTROS
# ==========================================================================
# Este script automatiza la inicialización de Git, la vinculación con Vercel,
# la creación del repositorio en GitHub y la configuración de secretos.
# ==========================================================================

# Finalizar script ante cualquier error
set -e

echo "🚀 Iniciando proceso de despliegue Zero-Touch..."

# 1. Verificar herramientas instaladas
if ! command -v git &> /dev/null; then
    echo "❌ Error: git no está instalado." >&2
    exit 1
fi

if ! command -v jq &> /dev/null; then
    echo "❌ Error: jq no está instalado." >&2
    exit 1
fi

if ! command -v gh &> /dev/null; then
    echo "❌ Error: GitHub CLI (gh) no está instalado." >&2
    exit 1
fi

if ! command -v vercel &> /dev/null; then
    echo "❌ Error: Vercel CLI (vercel) no está instalado." >&2
    exit 1
fi

# 2. Inicializar repositorio local de Git
echo "📦 Inicializando repositorio local de Git..."
git init -b main

# 3. Vincular localmente con Vercel de forma silenciosa
echo "▲ Vinculando proyecto local con Vercel..."
vercel link --yes --scope mario-vicente-s-projects

# Verificar que se creó el archivo de configuración de Vercel
if [ ! -f .vercel/project.json ]; then
    echo "❌ Error: No se pudo crear .vercel/project.json" >&2
    exit 1
fi

# 4. Extraer credenciales y tokens
echo "🔑 Extrayendo secretos y tokens locales..."
VERCEL_ORG_ID=$(jq -r '.orgId' .vercel/project.json)
VERCEL_PROJECT_ID=$(jq -r '.projectId' .vercel/project.json)
VERCEL_TOKEN=$(jq -r '.token' "$HOME/Library/Application Support/com.vercel.cli/auth.json")

if [ -z "$VERCEL_ORG_ID" ] || [ -z "$VERCEL_PROJECT_ID" ] || [ -z "$VERCEL_TOKEN" ]; then
    echo "❌ Error: No se pudieron extraer todas las credenciales de Vercel necesarias." >&2
    exit 1
fi

# 5. Agregar archivos al stage y realizar commit inicial
echo "💾 Agregando archivos al commit inicial..."
git add .
git commit -m "feat: initial commit with industrial landing page and CI/CD workflow"

# 6. Crear el repositorio remoto en GitHub
# Asume que el usuario está autenticado en GitHub CLI.
REPO_NAME="ezio-landing"
echo "🐙 Creando repositorio remoto en GitHub: $REPO_NAME..."
# Si ya existe, gh fallará, así que permitimos continuar si el repo ya está creado o manejamos el error
gh repo create "$REPO_NAME" --public --source=. --remote=origin || {
    echo "⚠️  El repositorio puede que ya exista en GitHub. Intentando continuar..."
}

# 7. Subir Secretos a GitHub
echo "🔒 Configurando secretos en GitHub..."
gh secret set VERCEL_TOKEN --body "$VERCEL_TOKEN"
gh secret set VERCEL_ORG_ID --body "$VERCEL_ORG_ID"
gh secret set VERCEL_PROJECT_ID --body "$VERCEL_PROJECT_ID"

# 8. Realizar push inicial para disparar GitHub Actions
echo "📤 Realizando el primer push a GitHub en la rama 'main'..."
git push -u origin main

echo "🎯 ¡Proceso completado exitosamente! El pipeline de CI/CD ha sido iniciado en GitHub Actions."
echo "Puedes revisar el estado de tu despliegue en GitHub o en tu panel de Vercel."
