#!/usr/bin/env bash
# PreToolUse sobre Bash — bloquea los comandos que rompen algo de verdad.
#
# El caso real que esto evita: la IA, atascada con un hook que falla, decide que
# `git commit --no-verify` resuelve el problema. No lo resuelve: apaga la única
# red que había.
set -uo pipefail

ENTRADA="$(cat)"
CMD="$(printf '%s' "$ENTRADA" | node -e '
  let s="";
  process.stdin.on("data",d=>s+=d).on("end",()=>{
    try { const j=JSON.parse(s); process.stdout.write(j?.tool_input?.command ?? ""); }
    catch { process.stdout.write(""); }
  });
' 2>/dev/null)"

[ -z "$CMD" ] && exit 0

negar() {
  node -e '
    const razon = process.argv[1];
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: razon
      }
    }));
  ' "$1"
  exit 0
}

# Saltarse las barandillas
case "$CMD" in
  *"commit"*"--no-verify"*|*"commit"*" -n "*|*"--no-verify"*)
    negar "git commit --no-verify está bloqueado. Si un hook falla, el problema es el código, no el hook. Arreglá lo que reporta y volvé a commitear." ;;
esac

# Force push sobre la rama principal
case "$CMD" in
  *"push"*"--force"*|*"push"*" -f "*)
    case "$CMD" in
      *main*|*master*)
        negar "git push --force sobre main está bloqueado. Abrí una rama y un PR." ;;
    esac ;;
esac

# Migraciones contra producción sin ensayo previo
case "$CMD" in
  *"supabase db push"*)
    case "$CMD" in
      *"--dry-run"*) ;;
      *) negar "supabase db push sin --dry-run está bloqueado. Estas migraciones se aplican sobre la base de PRODUCCIÓN del CRM, compartida con el sistema interno. Corré primero: supabase db push --dry-run, revisá la salida, y aplicá desde el repositorio del CRM." ;;
    esac ;;
  *"supabase db reset"*"--linked"*)
    negar "supabase db reset --linked borra la base remota. Nunca desde este repositorio." ;;
esac

# Contaminar el entorno global del usuario
case "$CMD" in
  *"npm i -g"*|*"npm install -g"*|*"pnpm add -g"*)
    negar "No instales paquetes globales. Todo va como dependencia del proyecto." ;;
esac

# rm -rf peligroso
case "$CMD" in
  *"rm -rf /"*|*"rm -rf ~"*|*"rm -rf .."*)
    negar "rm -rf fuera del directorio del proyecto está bloqueado." ;;
esac

# La clave de servicio en el cliente
case "$CMD" in
  *"NEXT_PUBLIC_SUPABASE_SERVICE"*|*"NEXT_PUBLIC_"*"SERVICE_ROLE"*)
    negar "Una clave de servicio en una variable NEXT_PUBLIC_* la publica en el navegador. Nunca." ;;
esac

exit 0
