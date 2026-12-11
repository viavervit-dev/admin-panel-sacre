#!/usr/bin/env bash
# Prepara el flujo de desarrollo con agentes (OpenCode + MCPs + Ponytail) en una máquina nueva.
# Idempotente: solo hace lo que falta. Nota: registra Engram en la configuración GLOBAL de
# OpenCode de tu usuario (`engram setup opencode`); lo demás (plugin, MCPs portables) queda
# declarado en el repo (.opencode/opencode.jsonc). Tus credenciales de modelos y permisos
# personales siguen siendo tuyos: `opencode auth login`, una vez por máquina.
# Soporta Linux y macOS. Ejecutar desde cualquier lugar: `bash scripts/dev-setup.sh`.
set -uo pipefail

# Versiones fijadas a propósito: subirlas es un cambio explícito en PR, no el default.
ENGRAM_VERSION="3.7.2"
CODEGRAPH_VERSION="1.6.7"

MANUAL=0

nota() { printf '\n==> %s\n' "$1"; }
ok() { printf '  ✔ %s\n' "$1"; }
aviso() { printf '  ⚠ %s\n' "$1"; MANUAL=1; }

cd "$(dirname "$0")/.." || { echo "No puedo entrar al directorio del repo."; exit 1; }

command -v git >/dev/null 2>&1 || { echo "Falta git. Instálalo primero."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "Falta Node.js/npm (ver README, sección Instalación)."; exit 1; }

nota "OpenCode CLI"
if command -v opencode >/dev/null 2>&1; then
  if ver=$(opencode --version 2>/dev/null); then ok "$ver"; else ok "opencode instalado"; fi
else
  aviso "No está instalado. Ejecuta: curl -fsSL https://opencode.ai/install | bash"
  aviso "Luego abre una terminal nueva (el instalador no modifica la sesión actual) y vuelve a correr este script."
fi

nota "Dependencias del proyecto"
if npm ci --silent; then ok "npm ci"; else aviso "npm ci falló"; fi

nota "CodeGraph (índice de código local, MCP)"
if ! command -v codegraph >/dev/null 2>&1; then
  echo "  Instalando @colbymchenry/codegraph@${CODEGRAPH_VERSION} globalmente..."
  npm install -g "@colbymchenry/codegraph@${CODEGRAPH_VERSION}" >/dev/null 2>&1 || true
fi
if command -v codegraph >/dev/null 2>&1; then
  if ver=$(codegraph --version 2>/dev/null); then ok "$ver"; else ok "codegraph instalado"; fi
  # La declaración del servidor MCP viaja en .opencode/opencode.jsonc; solo falta el índice por proyecto.
  if [ -f .codegraph/codegraph.db ]; then
    ok "índice ya construido (.codegraph/)"
  else
    echo "  Construyendo índice (codegraph init)..."
    codegraph init >/dev/null 2>&1 && ok "índice construido" || aviso "codegraph init falló; corre 'codegraph init' a mano"
  fi
else
  aviso "codegraph no quedó en PATH. Revisa el bin global de tu gestor de Node (npm config get prefix)."
fi

nota "Engram (memoria persistente, MCP + plugin)"
if ! command -v engram >/dev/null 2>&1; then
  case "$(uname -s)" in
    Linux) os="linux" ;;
    Darwin) os="darwin" ;;
    *) os="" ;;
  esac
  case "$(uname -m)" in
    x86_64 | amd64) arch="amd64" ;;
    arm64 | aarch64) arch="arm64" ;;
    *) arch="" ;;
  esac
  if [ -n "$os" ] && [ -n "$arch" ]; then
    base="https://github.com/Gentleman-Programming/engram/releases/download/v${ENGRAM_VERSION}"
    pkg="engram_${ENGRAM_VERSION}_${os}_${arch}.tar.gz"
    tmp=$(mktemp -d)
    echo "  Descargando engram v${ENGRAM_VERSION} (${os}/${arch})..."
    if curl -fsSL -o "$tmp/$pkg" "$base/$pkg" && curl -fsSL -o "$tmp/checksums.txt" "$base/checksums.txt"; then
      want=$(awk -v f="$pkg" '$2 == f || $2 == "*" f { print $1 }' "$tmp/checksums.txt")
      if [ -n "$want" ]; then
        if [ "$os" = "darwin" ] && ! command -v sha256sum >/dev/null 2>&1; then have=$(shasum -a 256 "$tmp/$pkg" | cut -d' ' -f1)
        else have=$(sha256sum "$tmp/$pkg" | cut -d' ' -f1); fi
        if [ "$want" = "$have" ]; then
          tar -xzf "$tmp/$pkg" -C "$tmp" engram && mkdir -p "$HOME/.local/bin" && install -m 755 "$tmp/engram" "$HOME/.local/bin/engram" && ok "engram v${ENGRAM_VERSION} instalado en ~/.local/bin"
        else
          aviso "Checksum no coincide para $pkg; no se instaló."
        fi
      else
        aviso "El checksum de $pkg no está en checksums.txt."
      fi
    else
      aviso "No se pudo descargar engram; alternativa: brew install gentleman-programming/tap/engram"
    fi
    rm -rf "$tmp"
    # ~/.local/bin puede no estar en el PATH de esta sesión aunque el instalador oficial lo agregue.
    case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) export PATH="$HOME/.local/bin:$PATH" ;; esac
  else
    aviso "Plataforma sin binario publicado. Instala engram a mano: https://github.com/Gentleman-Programming/engram"
  fi
fi
if command -v engram >/dev/null 2>&1; then
  if ver=$(engram --version 2>/dev/null); then ok "$ver"; else ok "engram instalado"; fi
  # Registro oficial por máquina: copia el plugin con las rutas correctas del binario
  # y registra el servidor MCP en tu config global de OpenCode (idempotente). No se declara
  # en el repo para no duplicar el servidor.
  if engram setup opencode >/dev/null 2>&1; then ok "integrado con OpenCode (engram setup opencode)"; else aviso "engram setup opencode falló; corre el comando a mano"; fi
else
  aviso "engram no quedó disponible; instala el binario y vuelve a correr este script."
fi

nota "Ponytail (plugin de OpenCode)"
# Declarado y versionado en .opencode/opencode.jsonc: OpenCode lo autoinstala al iniciar.
if command -v opencode >/dev/null 2>&1; then ok "declarado en .opencode/opencode.jsonc (autoinstalado al iniciar OpenCode)"; else aviso "requiere OpenCode (paso anterior)"; fi

nota "Variables de entorno"
if [ ! -f .env ]; then
  if cp .env.example .env; then ok ".env creada desde .env.example (edítala con tus valores)"; else aviso "no se pudo crear .env desde .env.example"; fi
else
  ok ".env ya existe"
fi

nota "Hooks de git"
if git config core.hooksPath .githooks; then
  ok "core.hooksPath → .githooks (validación del formato de commit en commit-msg)"
else
  aviso "no se pudo configurar core.hooksPath; corre 'git config core.hooksPath .githooks' a mano"
fi

nota "Verificación final (manual, una vez por máquina)"
echo "  1. Abre una terminal nueva y ejecuta: opencode mcp list"
echo "     Esperado: codegraph, context7 y engram conectados."
echo "  2. Configura tus credenciales de modelos: opencode auth login"
echo "  3. En la raíz del proyecto: opencode  → el agente 'lead' debe ser el por defecto."

if [ "$MANUAL" -eq 0 ]; then
  printf '\nListo: flujo de agentes completo. Revisa los pasos manuales de arriba.\n'
else
  printf '\nTerminó con pasos manuales pendientes (marcados con ⚠).\n'
  exit 1
fi
