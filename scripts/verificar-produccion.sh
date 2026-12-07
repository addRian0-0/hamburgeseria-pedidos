#!/usr/bin/env bash
# Pruebas automáticas de seguridad contra el sitio publicado.
# Uso:  bash verificar-produccion.sh > evidencia-produccion.txt
# Cubre CP-45 (salud), CP-44 (cabeceras), CP-31 (sin sesión), CP-33 (token alterado),
# CP-34 (inyección NoSQL) y CP-20 b/c (credenciales inválidas). No crea pedidos.
U="${1:-https://hamburgeseria-pedidos.vercel.app}"
echo "Sitio: $U"
echo "Fecha: $(date '+%d/%m/%Y %H:%M:%S %Z')"
echo

echo "=== CP-45 · /api/salud ==="
curl -s -w "\nHTTP %{http_code}\n" "$U/api/salud"
echo

echo "=== CP-44 · Cabeceras de seguridad (página de inicio) ==="
curl -sI "$U/" | grep -iE "^(HTTP|content-security-policy|x-frame-options|x-content-type-options|referrer-policy|permissions-policy|strict-transport-security|x-powered-by)"
echo "(X-Powered-By NO debe aparecer arriba)"
echo "--- /api/pedidos ---"
curl -s -D - -o /dev/null "$U/api/pedidos" | grep -iE "^(HTTP|cache-control)"
echo

echo "=== CP-31 · Paneles sin sesión (esperado: 307 hacia /) ==="
for r in /admin /cocina /admin/reportes; do
  curl -s -o /dev/null -w "$r -> HTTP %{http_code}  Location: %{redirect_url}\n" "$U$r"
done
echo "--- API sin sesión (esperado: 401) ---"
curl -s -w "  HTTP %{http_code}\n" "$U/api/pedidos"
curl -s -w "  HTTP %{http_code}\n" "$U/api/reportes?desde=2026-11-01&hasta=2026-11-30"
echo

echo "=== CP-33 · Token alterado (esperado: 401) ==="
curl -s -w "  HTTP %{http_code}\n" -H "Cookie: sesion=eyJhbGciOiJIUzI1NiJ9.eyJyb2wiOiJhZG1pbiJ9.firmaFalsa" "$U/api/pedidos"
echo

echo "=== CP-34 · Inyección NoSQL en el login (esperado: 400) ==="
curl -s -w "  HTTP %{http_code}\n" -X POST "$U/api/auth/login" -H "Content-Type: application/json" \
  -d '{"usuario":"admin","password":{"$ne":null}}'
echo

echo "=== CP-20 b/c · Credenciales inválidas (esperado: 401 y 400) ==="
curl -s -w "  HTTP %{http_code}\n" -X POST "$U/api/auth/login" -H "Content-Type: application/json" \
  -d '{"usuario":"noexiste","password":"incorrecta"}'
curl -s -w "  HTTP %{http_code}\n" -X POST "$U/api/auth/login" -H "Content-Type: application/json" \
  -d '{"usuario":"","password":""}'
