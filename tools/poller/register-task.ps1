<#
.SYNOPSIS
  Registers (or updates) the Windows scheduled task that runs the Jira poller every N minutes.

.DESCRIPTION
  The interval comes from jira.pollMinutes in factory.config.json (set it on the dashboard's Settings page).
  The task runs as you, only while you are logged on, so it uses your Git and GitHub CLI credentials.
  JIRA_API_TOKEN (and JIRA_EMAIL for Jira Cloud) must be user environment variables, for example:
    [Environment]::SetEnvironmentVariable('JIRA_API_TOKEN', '<token>', 'User')
  Output goes to .factory/poller.log; the latest run's summary is shown on the dashboard's Settings page.

.PARAMETER Hidden
  Start node through `conhost.exe --headless` so no console window flashes at each run.

.PARAMETER Unregister
  Remove the task instead.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File tools\poller\register-task.ps1 -Hidden
#>
param(
  [switch]$Hidden,
  [switch]$Unregister
)
$ErrorActionPreference = 'Stop'
$TaskName = 'AI factory Jira poller'

if ($Unregister) {
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
  Write-Host "Removed the task '$TaskName'."
  return
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$configFile = Join-Path $repoRoot 'factory.config.json'
if (-not (Test-Path $configFile)) { throw "factory.config.json not found; set up Jira on the dashboard's Settings page first." }
$config = Get-Content $configFile -Raw | ConvertFrom-Json
$minutes = [int]$config.jira.pollMinutes
if ($minutes -lt 1) { $minutes = 10 }

$node = (Get-Command node -ErrorAction Stop).Source
$main = Join-Path $PSScriptRoot 'main.ts'
$nodeArgs = "--disable-warning=ExperimentalWarning `"$main`""

if (-not [Environment]::GetEnvironmentVariable('JIRA_API_TOKEN', 'User')) {
  Write-Warning 'JIRA_API_TOKEN is not set as a user environment variable; the scheduled runs will fail until it is.'
}

if ($Hidden) {
  $action = New-ScheduledTaskAction -Execute 'conhost.exe' -Argument "--headless `"$node`" $nodeArgs" -WorkingDirectory $repoRoot
} else {
  $action = New-ScheduledTaskAction -Execute $node -Argument $nodeArgs -WorkingDirectory $repoRoot
}
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes $minutes)
# An implementation run can take a while; never start a second copy (the poller also holds a lock).
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 4) -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries
$principal = New-ScheduledTaskPrincipal -UserId ([Security.Principal.WindowsIdentity]::GetCurrent().Name) -LogonType Interactive -RunLevel Limited

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Force | Out-Null
Write-Host "Registered '$TaskName': every $minutes min, from $repoRoot. Log: $(Join-Path $repoRoot '.factory\poller.log')"
Write-Host "Run it now with: Start-ScheduledTask -TaskName '$TaskName'"
