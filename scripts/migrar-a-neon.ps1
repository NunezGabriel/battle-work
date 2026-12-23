# Copia la base local (tablas y datos) a una base vacía de Neon y comprueba que llegó igual.
# La base local solo se lee. Uso, desde la carpeta del proyecto:
#   powershell -ExecutionPolicy Bypass -File scripts\migrar-a-neon.ps1

Set-Location (Split-Path $PSScriptRoot)

function Stop-WithMessage($message) {
	Write-Host "`n$message" -ForegroundColor Red
	exit 1
}

function Invoke-Step($step) {
	docker compose exec -T -e NEON_URL db sh /tmp/migrar-a-neon.sh $step
}

if (-not $env:NEON_URL) {
	Write-Host 'Pega la cadena de conexión de Neon y presiona Enter (no se verá en pantalla).'
	$secret = Read-Host 'Cadena' -AsSecureString
	$env:NEON_URL = [Net.NetworkCredential]::new('', $secret).Password
}

try {
	if ($env:NEON_URL -notmatch 'postgres(ql)?://[^\s''"]+') {
		Stop-WithMessage 'Eso no parece una cadena de conexión. Debe empezar con postgresql://'
	}
	# pg_restore y Flyway necesitan la conexión directa, no la del pooler.
	$env:NEON_URL = $Matches[0] -replace '-pooler(?=\.)', ''
	$neon = [Uri]$env:NEON_URL

	docker compose cp scripts/migrar-a-neon.sh db:/tmp/migrar-a-neon.sh 2>$null
	if ($LASTEXITCODE -ne 0) {
		Stop-WithMessage 'La base local no está corriendo. Abre Docker Desktop, corre "docker compose up -d" y vuelve a intentarlo.'
	}

	Write-Host "`n1/4 Conectando con Neon..."
	$tables = Invoke-Step check
	if ($LASTEXITCODE -ne 0) {
		Stop-WithMessage 'No se pudo entrar a Neon. Copia otra vez la cadena completa, con la contraseña visible.'
	}
	if ([int]$tables -gt 0) {
		Stop-WithMessage "Esa base de Neon ya tiene $tables tablas y no las voy a pisar. No se cambió nada."
	}

	Write-Host '2/4 Guardando una copia de la base local...'
	Invoke-Step dump
	if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'No se pudo copiar la base local. Neon sigue vacía.' }
	New-Item -ItemType Directory -Force backups | Out-Null
	$backup = 'backups/battlework-{0:yyyyMMdd-HHmmss}.dump' -f (Get-Date)
	docker compose cp db:/tmp/battlework.dump $backup 2>$null
	if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'No se pudo guardar la copia. Neon sigue vacía.' }

	Write-Host '3/4 Subiendo a Neon...'
	Invoke-Step restore
	if ($LASTEXITCODE -ne 0) { Stop-WithMessage 'La carga falló y se deshizo completa: Neon sigue vacía.' }

	Write-Host '4/4 Comparando tabla por tabla...'
	$local = @(Invoke-Step local)
	$remote = @(Invoke-Step neon)
	if ($local.Count -eq 0 -or ($local -join "`n") -ne ($remote -join "`n")) {
		Write-Host "Local:`n$($local -join "`n")`nNeon:`n$($remote -join "`n")"
		Stop-WithMessage 'Los datos no coinciden. Si usaste la app mientras se copiaba, es por eso; tu base local sigue intacta.'
	}
	foreach ($line in $local) {
		$name, $rows, $null = $line -split ' '
		Write-Host ('   {0,-24}{1,5} filas, iguales' -f $name, $rows)
	}

	Write-Host "`nListo: Neon tiene los mismos datos que tu base local." -ForegroundColor Green
	Write-Host "Copia guardada en $backup"
	Write-Host "`nLo que te va a pedir Render:"
	Write-Host "   DB_HOST      $($neon.Host)"
	Write-Host '   DB_PASSWORD  lo que está entre ":" y "@" en la cadena que pegaste'
	$name = $neon.AbsolutePath.Trim('/')
	$user = $neon.UserInfo.Split(':')[0]
	if ($name -ne 'neondb' -or $user -ne 'neondb_owner') {
		Write-Host "Además, cambia en render.yaml: DB_NAME por $name y DB_USER por $user" -ForegroundColor Yellow
	}
}
finally {
	docker compose exec -T db sh /tmp/migrar-a-neon.sh clean 2>$null
	Remove-Item Env:NEON_URL -ErrorAction SilentlyContinue
}
