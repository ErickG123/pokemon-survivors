param([string]$Container = 'pokemon-survivors-postgres-1', [string]$User = 'expeditions')
$ErrorActionPreference = 'Stop'
$Suffix = [guid]::NewGuid().ToString('N')
$Database = 'expeditions_qa_' + $Suffix
$Dump = '/tmp/expeditions-qa-' + $Suffix + '.dump'
$Created = $false
function Invoke-CheckedDocker {
 param([string[]]$Arguments)
 & docker @Arguments
 if ($LASTEXITCODE -ne 0) { throw "Docker terminou com código $LASTEXITCODE" }
}
$Query = 'SELECT (SELECT count(*) FROM schema_migrations), (SELECT count(*) FROM users), (SELECT count(*) FROM verified_runs);'
try {
 $Before = (& docker exec $Container psql -U $User -d expeditions -At -c $Query).Trim()
 if ($LASTEXITCODE -ne 0) { throw 'Consulta inicial da origem falhou' }
 Invoke-CheckedDocker @('exec',$Container,'pg_dump','-U',$User,'-d','expeditions','-Fc','-f',$Dump)
 Invoke-CheckedDocker @('exec',$Container,'createdb','-U',$User,$Database)
 $Created = $true
 Invoke-CheckedDocker @('exec',$Container,'pg_restore','-U',$User,'-d',$Database,'--exit-on-error',$Dump)
 $Original = (& docker exec $Container psql -U $User -d expeditions -At -c $Query).Trim()
 if ($LASTEXITCODE -ne 0) { throw 'Consulta da origem falhou' }
 if ($Original -ne $Before) { throw 'A origem mudou durante o backup. Repita a verificação em uma janela estável.' }
 $Restored = (& docker exec $Container psql -U $User -d $Database -At -c $Query).Trim()
 if ($LASTEXITCODE -ne 0 -or $Original -ne $Restored) { throw "Contagens diferentes: $Original / $Restored" }
 Write-Output "PASS restauração isolada $Original"
} finally {
 if ($Created) { Invoke-CheckedDocker @('exec',$Container,'dropdb','-U',$User,$Database) }
 Invoke-CheckedDocker @('exec',$Container,'rm','-f',$Dump)
}
