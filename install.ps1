<#
.SYNOPSIS
  Installs the Discord // system24 browser extension, the desktop app theme, or both on Windows.
.DESCRIPTION
  irm https://raw.githubusercontent.com/ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser/main/install.ps1 | iex

  Browsers only let you add an unpacked extension by hand, so the first time it shows the clicks that are left.
  Running it again updates the files. Your settings are kept.
  The desktop app theme needs Vencord, Equicord, Vesktop or BetterDiscord. Those are unofficial, and Discord does not allow them.
.PARAMETER Install
  What to install, without the question: extension, theme. Separate several with commas.
.PARAMETER Yes
  Ask nothing. Installs the extension unless you use -Install.
.PARAMETER Uninstall
  Remove the extension folder and the theme file, or only what you name with -Install.
#>
[CmdletBinding()]
param([string[]]$Install, [switch]$Yes, [switch]$Uninstall)
# A child scope, so running this through iex leaves the caller's session as it was.
& {
    $ErrorActionPreference = 'Stop'
    $ProgressPreference = 'SilentlyContinue'
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $repo = 'ShadowGrey000/Discord-system24-And-Vertical-Servers-Theme-For-Browser'
    $releases = "https://github.com/$repo/releases"
    # Whether each release file has a .sha256 file beside it.
    $hashFiles = $false
    $extension = @{
        names = @('Discord // system24')
        title = 'Discord // system24'
        short = 'Extension'
        folder = 'Discord-system24'
        root = ''
        manifest = 'extension\manifest.json'
        asset = 'Discord-system24-extension-{version}.zip'
        load = @(@{ path = 'extension' })
        refresh = 'Refresh your Discord tab.'
    }
    $themeFile = 'system24-shadow-hub.theme.css'
    $accentColor = '124;138;255'; $selectedColor = '48;54;92'
    $shades = '183;191;255', '157;167;255', '134;147;255', '114;127;235', '94;105;194', '72;80;148'
    $logo = @(
        '######7 ##7#######7 ######7 ######7 ######7 ######7'
        '##F==##7##|##F====J##F====J##F===##7##F==##7##F==##7'
        '##|  ##|##|#######7##|     ##|   ##|######FJ##|  ##|'
        '##|  ##|##|L====##|##|     ##|   ##|##F==##7##|  ##|'
        '######FJ##|#######|L######7L######FJ##|  ##|######FJ'
        'L=====J L=JL======J L=====J L=====J L=J  L=JL=====J'
    )
    # The logo and colors need a real console. Anything else, and -Yes, gets plain lines.
    $fancy = !$Yes -and !$env:NO_COLOR -and $Host.Name -eq 'ConsoleHost' -and $Host.UI.SupportsVirtualTerminal -and
        ![Console]::IsInputRedirected -and ![Console]::IsOutputRedirected -and [Console]::WindowWidth -ge 60
    # This file stays ASCII: Windows PowerShell misreads other characters in a script without a BOM.
    # The glyphs are ones Consolas has, for the classic console window.
    $esc = [string][char]27
    $dot = [char]0x25CF; $ring = [char]0x25CB; $arrow = [char]0x25BA
    $down = [char]0x2502; $across = [char]0x2500; $fork = [char]0x251C; $corner = [char]0x2514
    $full = [string][char]0x2588; $empty = [string][char]0x2591
    $ui = @{ open = $false }

    function Format-Color($text, $color) {
        $code = switch ($color) {
            'accent' { "38;2;$accentColor" }
            'dim' { '38;2;128;134;139' }
            'yellow' { '38;2;235;190;110' }
            'bold' { '1' }
            'selected' { "48;2;$selectedColor;38;2;245;248;250" }
            default { "38;2;$color" }
        }
        "$esc[${code}m$text$esc[0m"
    }
    # An open line is one in progress. The next line replaces it.
    function Write-Line($text, [switch]$Open) {
        $start = if ($ui.open) { "`r$esc[K" } else { '' }
        $ui.open = [bool]$Open
        Write-Host "$start$text" -NoNewline:$Open
    }
    function Write-Gap { if (!$ui.open) { Write-Line "  $(Format-Color $down accent)" } }
    function Split-Text([string]$text, [int]$width) {
        $line = ''
        foreach ($word in $text -split ' ') {
            if ($line -and $line.Length + 1 + $word.Length -gt $width) { $line; $line = $word }
            elseif ($line) { $line += " $word" }
            else { $line = $word }
        }
        $line
    }
    function Write-Title($text) {
        Write-Host ''
        if (!$fancy) { Write-Host $text -ForegroundColor Green; return }
        if ([Console]::WindowWidth -ge 78) {
            # Letters stand for the corners and lines of the box drawing font.
            $glyphs = @{ '#' = 0x2588; '=' = 0x2550; '|' = 0x2551; 'F' = 0x2554; '7' = 0x2557; 'L' = 0x255A; 'J' = 0x255D; ' ' = 0x20 }
            for ($i = 0; $i -lt $logo.Count; $i++) {
                $row = -join ($logo[$i].ToCharArray() | ForEach-Object { [char]$glyphs["$_"] })
                Write-Host "  $(Format-Color $row $shades[$i % $shades.Count])"
            }
            Write-Host ''
        }
        Write-Line "  $(Format-Color $dot accent)  $(Format-Color $text bold)"
    }
    function Write-Step($label, $detail) {
        if (!$fancy) { Write-Host "  ${label}: $detail"; return }
        Write-Gap
        # The download bar is colored already and fits.
        $lines = @(if ("$detail".Contains($esc)) { "$detail" } else { Split-Text "$detail" ([Console]::WindowWidth - 24) })
        Write-Line "  $(Format-Color "$fork$across$dot" accent)  $($label.PadRight(16))$(Format-Color $lines[0] dim)"
        foreach ($line in $lines | Select-Object -Skip 1) { Write-Line "  $(Format-Color $down accent)$(' ' * 20)$(Format-Color $line dim)" }
    }
    function Start-Step($label, $detail) {
        if (!$fancy) { return }
        Write-Gap
        Write-Line "  $(Format-Color "$fork$across" accent)$(Format-Color $ring dim)  $($label.PadRight(16))$(Format-Color $detail dim)" -Open
    }
    function Write-Note($text) {
        if (!$fancy) { Write-Host "  $text" -ForegroundColor Yellow; return }
        Write-Gap
        $mark = Format-Color '!' yellow
        foreach ($line in Split-Text $text ([Console]::WindowWidth - 9)) {
            Write-Line "  $(Format-Color $down accent) $mark  $(Format-Color $line yellow)"
            $mark = ' '
        }
    }
    function Write-End($text, [string[]]$next, $color = 'accent') {
        if ($fancy) {
            Write-Gap
            Write-Line "  $(Format-Color "$corner$across$arrow" accent)  $(Format-Color $text $color)"
        } else {
            Write-Host "  $text" -ForegroundColor $(if ($color -eq 'accent') { 'Green' } else { 'Yellow' })
        }
        for ($i = 0; $i -lt $next.Count; $i++) {
            if (!$fancy) { Write-Host "  $($i + 1). $($next[$i])"; continue }
            $lead = "$($i + 1)."
            foreach ($line in Split-Text $next[$i] ([Console]::WindowWidth - 12)) { Write-Host "       $lead $line"; $lead = '  ' }
        }
        Write-Host ''
    }

    function Read-Answer($question) {
        if (!$fancy) { return Read-Host "  $question" }
        Write-Gap
        $lines = @(Split-Text $question ([Console]::WindowWidth - 16))
        for ($i = 0; $i -lt $lines.Count; $i++) {
            $text = "  $(Format-Color $down accent) $(Format-Color $(if ($i) { ' ' } else { '?' }) accent)  $($lines[$i])"
            if ($i -lt $lines.Count - 1) { Write-Line $text } else { Write-Host "$text " -NoNewline }
        }
        Read-Host
    }
    function Confirm-Choice($question, $default) {
        if ($Yes) { return $default }
        $answer = Read-Answer "$question $(if ($default) { '[Y/n]' } else { '[y/N]' })"
        if (!"$answer".Trim()) { return $default }
        "$answer".Trim() -match '^y'
    }
    # A menu with arrow keys. Each item has a name, a title, a line about it and, if wanted, its own color.
    # Returns the names chosen. Without -Many that is the one Enter was pressed on.
    function Select-Item($question, $items, [string[]]$default, [switch]$Many) {
        $picked = @{}
        foreach ($name in $default) { $picked[$name] = $true }
        $at = [Math]::Max(0, [array]::IndexOf(@($items | ForEach-Object { $_.name }), "$($default[0])"))
        $wide = ($items | ForEach-Object { $_.title.Length } | Measure-Object -Maximum).Maximum
        $keys = "$([char]0x2191)$([char]0x2193) move, "
        $help = $keys + $(if ($Many) { 'Space select, Enter install' } else { 'Enter choose' })
        $hint = $help
        $done = $false
        Write-Gap
        Write-Line "  $(Format-Color $dot accent)  $(Format-Color $question bold)"
        [Console]::CursorVisible = $false
        try {
            while ($true) {
                for ($i = 0; $i -lt $items.Count; $i++) {
                    $item = $items[$i]
                    $on = if ($Many) { $picked[$item.name] } else { $i -eq $at }
                    $title = $item.title.PadRight($wide)
                    $room = [Console]::WindowWidth - $wide - 14
                    $about = "$($item.about)"
                    if ($about.Length -gt $room) { $about = $about.Substring(0, $room - 3) + '...' }
                    $mark = if ($on) { $dot } else { $ring }
                    $row = if ($item.color) {
                        "$(if ($i -eq $at -and !$done) { $arrow } else { ' ' }) $(Format-Color $mark $item.color) $(Format-Color $title $item.color)  $(Format-Color $about dim)"
                    } elseif ($i -eq $at -and !$done) {
                        Format-Color "$arrow $mark $title  $about " selected
                    } elseif ($on) {
                        "  $(Format-Color $mark accent) $title  $(Format-Color $about dim)"
                    } else {
                        Format-Color "  $mark $title  $about" dim
                    }
                    Write-Host "`r$esc[K  $(Format-Color $down accent)  $row"
                }
                if ($done) { Write-Host "$esc[K" -NoNewline; break }
                Write-Host "`r$esc[K  $(Format-Color $down accent)  $(Format-Color $hint dim)" -NoNewline
                $hint = $help
                # A blocking read would ignore Ctrl+C until the next key.
                while (![Console]::KeyAvailable) { Start-Sleep -Milliseconds 20 }
                $key = [Console]::ReadKey($true)
                $number = if ("$($key.KeyChar)" -match '^[1-9]$') { [int]"$($key.KeyChar)" - 1 } else { -1 }
                if ($key.Key -eq 'UpArrow') { $at = ($at + $items.Count - 1) % $items.Count }
                elseif ($key.Key -eq 'DownArrow') { $at = ($at + 1) % $items.Count }
                elseif ($key.Key -eq 'Enter') {
                    if (!$Many -or ($items | Where-Object { $picked[$_.name] })) { $done = $true }
                    else { $hint = 'Select at least one with Space' }
                }
                elseif ($number -ge 0 -and $number -lt $items.Count) {
                    $at = $number
                    if ($Many) { $picked[$items[$at].name] = !$picked[$items[$at].name] }
                }
                elseif ($Many -and $key.Key -eq 'Spacebar') { $picked[$items[$at].name] = !$picked[$items[$at].name] }
                Write-Host "`r$esc[$($items.Count)A" -NoNewline
            }
        } finally { [Console]::CursorVisible = $true }
        if ($Many) { $items | Where-Object { $picked[$_.name] } | ForEach-Object { $_.name } } else { $items[$at].name }
    }

    # The latest release redirects to its tag. A tag such as v1.2.0-r1 holds version 1.2.0.
    function Get-Latest {
        Start-Step 'Release' 'looking for the latest one'
        $response = [Net.WebRequest]::Create("$releases/latest").GetResponse()
        $tag = $response.ResponseUri.Segments[-1]
        $response.Close()
        if ($tag -notmatch '^v(\d+(\.\d+)+)(-r\d+)?$') { throw "No release found at $releases." }
        $tag
        $Matches[1]
    }
    function Get-Expected($name) {
        if ($hashFiles) {
            Invoke-WebRequest -UseBasicParsing -Uri "$releases/download/$tag/$name.sha256" -OutFile (Join-Path $work 'expected.txt')
            return ([IO.File]::ReadAllText((Join-Path $work 'expected.txt')) -split '\s')[0]
        }
        # GitHub keeps a hash of every file it serves. The release page has no hourly limit, unlike the API.
        try {
            $page = (Invoke-WebRequest -UseBasicParsing "$releases/expanded_assets/$tag").Content
            if ($page -match "(?s)/$([regex]::Escape($name))`"(?:(?!/releases/download/).)*?sha256:([0-9a-f]{64})") { return $Matches[1] }
        } catch { }
        try { $data = Invoke-RestMethod -UseBasicParsing "https://api.github.com/repos/$repo/releases/tags/$tag" } catch { return }
        ("$(($data.assets | Where-Object { $_.name -eq $name }).digest)" -replace '^sha256:')
    }
    function Save-Release($name, $file) {
        Start-Step 'Download' 'connecting'
        $response = [Net.WebRequest]::Create("$releases/download/$tag/$name").GetResponse()
        try {
            $total = $response.ContentLength
            $in = $response.GetResponseStream()
            $out = [IO.File]::Create($file)
            try {
                $buffer = New-Object byte[] 262144
                $got = 0
                $clock = [Diagnostics.Stopwatch]::StartNew()
                $shown = -100
                do {
                    $read = $in.Read($buffer, 0, $buffer.Length)
                    $out.Write($buffer, 0, $read)
                    $got += $read
                    if (!$read -or $clock.ElapsedMilliseconds - $shown -ge 80) {
                        $shown = $clock.ElapsedMilliseconds
                        $size = if ($got -lt 1MB) { '{0:N0} KB' -f ($got / 1KB) } else { '{0:N1} MB' -f ($got / 1MB) }
                        if ($fancy -and $total -gt 0) {
                            $cells = [int][Math]::Floor(20 * $got / $total)
                            $size = "$(Format-Color ($full * $cells) accent)$(Format-Color ($empty * (20 - $cells)) dim) $('{0,3}' -f [int][Math]::Floor(100 * $got / $total))%  $size"
                        }
                        Start-Step 'Download' $size
                    }
                } while ($read)
            } finally { $out.Dispose() }
        } finally { $response.Dispose() }
        Write-Step 'Download' $size
        $expected = Get-Expected $name
        if (!$expected) { throw 'GitHub did not give the checksum of the download, so nothing was installed. Try again later.' }
        if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $expected) { throw 'The download does not match its checksum. Run this again.' }
        Write-Step 'Checksum' 'verified'
    }
    # Expand-Archive draws a progress banner over the logo in Windows PowerShell.
    function Expand-Release($zip, $to) {
        Start-Step 'Files' 'unpacking'
        Add-Type -AssemblyName System.IO.Compression.FileSystem
        [IO.Compression.ZipFile]::ExtractToDirectory($zip, $to)
    }

    function Get-ExtensionVersion($path) {
        $manifest = Join-Path $path $extension.manifest
        if (!(Test-Path -LiteralPath $manifest)) { return }
        $data = [IO.File]::ReadAllText($manifest) | ConvertFrom-Json
        if ($extension.names -contains $data.name) { $data.version }
    }
    function Get-ExtensionFolder {
        $folder = Join-Path $env:USERPROFILE $extension.folder
        # Moving the folder of an older name would make it a new extension without its settings.
        $legacy = if ($extension.legacy) { Join-Path $env:USERPROFILE $extension.legacy }
        if ($legacy -and !(Test-Path -LiteralPath $folder) -and (Get-ExtensionVersion $legacy)) { $folder = $legacy }
        if ((Test-Path -LiteralPath $folder) -and
            (!(Get-ExtensionVersion $folder) -or (Test-Path -LiteralPath (Join-Path $folder '.git')) -or (Get-Item -LiteralPath $folder -Force).LinkType)) {
            throw "$folder was not made by this installer, so it was left alone. Move or rename it, then run this again."
        }
        $folder
    }
    function Install-Extension {
        $folder = Get-ExtensionFolder
        $current = Get-ExtensionVersion $folder
        # Next to the folder, so the finished copy can be moved into place in one step.
        $work = "$folder.new-$([guid]::NewGuid().ToString('N').Substring(0, 8))"
        New-Item -ItemType Directory -Path $work | Out-Null
        try {
            $zip = Join-Path $work 'release.zip'
            Save-Release ($extension.asset -replace '\{tag\}', $tag -replace '\{version\}', $version) $zip
            $files = Join-Path $work 'files'
            Expand-Release $zip $files
            $new = if ($extension.root) { Join-Path $files $extension.root } else { $files }
            if ((Get-ExtensionVersion $new) -ne $version) { throw 'The download is not complete. Run this again.' }
            # The browser theme can be recolored from the new tab page, so an update keeps it.
            $theme = Join-Path $folder 'theme'
            if ($extension.keepTheme -and (Test-Path -LiteralPath (Join-Path $theme 'manifest.json'))) {
                Remove-Item -LiteralPath (Join-Path $new 'theme') -Recurse -Force
                Copy-Item -LiteralPath $theme -Destination $new -Recurse
            }
            $old = Join-Path $work 'old'
            if ($current) {
                try { Move-Item -LiteralPath $folder -Destination $old }
                catch { throw "$folder is in use, so nothing was changed. Close windows and terminals that are open in it, then run this again." }
            }
            try { Move-Item -LiteralPath $new -Destination $folder }
            catch { if ($current) { Move-Item -LiteralPath $old -Destination $folder }; throw }
        } finally {
            Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
        }
        Write-Step 'Files' $folder
        if ($current) {
            Write-End "$($extension.title) $version is ready. It was $current." @("Open chrome://extensions and click the reload icon on its card.", $extension.refresh)
            return
        }
        $next = @('Open chrome://extensions (or edge://extensions) and turn on Developer mode.')
        foreach ($load in $extension.load) {
            $next += "Click Load unpacked and select $(if ($load.path) { Join-Path $folder $load.path } else { $folder })$($load.note)"
        }
        $next += $extension.refresh
        $next += 'Keep the folder: the browser loads the extension from it. Run the same command again to update.'
        Write-End "$($extension.title) $version is ready to add to your browser" $next
    }
    function Uninstall-Extension {
        $folder = Get-ExtensionFolder
        if (!(Test-Path -LiteralPath $folder)) { Write-Step $extension.short "not installed in $folder"; return }
        Remove-Item -LiteralPath $folder -Recurse -Force
        Write-Step 'Removed' $folder
        Write-Note "Now open chrome://extensions and click Remove on the $($extension.names[0]) card. $($extension.refresh)"
    }

    # The client mods for the desktop app. Each has its own themes folder.
    function Get-ClientMods {
        foreach ($name in 'Vencord', 'Equicord', 'vesktop', 'equibop', 'BetterDiscord') {
            $folder = Join-Path $env:APPDATA $name
            if (Test-Path -LiteralPath $folder) { @{ name = $name; file = Join-Path $folder "themes\$themeFile" } }
        }
    }
    function Install-Theme {
        $mods = @(Get-ClientMods)
        if (!$mods) {
            Write-Note 'The desktop app theme needs Vencord, Equicord, Vesktop or BetterDiscord. None of them was found, so it was skipped.'
            return
        }
        $work = Join-Path ([IO.Path]::GetTempPath()) ('discord-system24-' + [guid]::NewGuid())
        New-Item -ItemType Directory -Path $work | Out-Null
        try {
            $new = Join-Path $work $themeFile
            Save-Release $themeFile $new
            foreach ($mod in $mods) {
                New-Item -ItemType Directory -Path (Split-Path $mod.file) -Force | Out-Null
                $note = ''
                if ((Test-Path -LiteralPath $mod.file) -and (Get-FileHash -LiteralPath $mod.file).Hash -ne (Get-FileHash -LiteralPath $new).Hash) {
                    # Its options are edited in the file itself.
                    Copy-Item -LiteralPath $mod.file -Destination "$($mod.file).bak" -Force
                    $note = '. Your earlier file, with any options you set, is next to it as .bak'
                }
                Copy-Item -LiteralPath $new -Destination $mod.file -Force
                Write-Step $mod.name "$($mod.file)$note"
            }
        } finally {
            Remove-Item -LiteralPath $work -Recurse -Force -ErrorAction SilentlyContinue
        }
        Write-End 'The desktop app theme is ready' @('In Discord, open Settings, Themes.', 'Turn on system24 // shadow hub and turn off other themes. In Vencord, click Load missing Themes first.')
    }
    function Uninstall-Theme {
        foreach ($mod in Get-ClientMods) {
            if (Test-Path -LiteralPath $mod.file) { Remove-Item -LiteralPath $mod.file; Write-Step 'Removed' $mod.file }
        }
    }

    $items = @(
        @{ name = 'extension'; title = 'Browser extension'; about = 'For discord.com in Chrome, Edge and Brave' }
        @{ name = 'theme'; title = 'Desktop app theme'; about = 'For Vencord, Equicord, Vesktop and BetterDiscord' }
    )
    $names = @($items | ForEach-Object { $_.name })
    if ($Install) {
        $chosen = @($Install -split '[\s,]+' -ne '' | ForEach-Object { $_.ToLowerInvariant() })
        $wrong = @($chosen | Where-Object { $names -notcontains $_ })
        if ($wrong) { throw "'$($wrong[0])' is not a choice. Use $($names -join ', ')." }
    }

    try {
        if ($Uninstall) {
            Write-Title 'Removing Discord // system24'
            if (!$chosen) { $chosen = $names }
            if ($chosen -contains 'extension') { Uninstall-Extension }
            if ($chosen -contains 'theme') { Uninstall-Theme }
            Write-End 'Done.'
            return
        }
        Write-Title 'Discord // system24 setup'
        if (!$chosen) {
            if ($Yes) {
                $chosen = @($names[0])
            } elseif ($fancy) {
                $chosen = @(Select-Item 'What do you want to install?' $items $names[0] -Many)
            } else {
                for ($i = 0; $i -lt $items.Count; $i++) { Write-Host "  $($i + 1)  $($items[$i].title): $($items[$i].about)" }
                while (!$chosen) {
                    $answer = "$(Read-Host '  What do you want to install? One or more numbers, such as 1,2. Enter for 1')".Trim()
                    if (!$answer) { $answer = '1' }
                    if ($answer -match '^[1-2]([\s,+]+[1-2])*$') { $chosen = @($answer -split '[\s,+]+' | ForEach-Object { $names[[int]$_ - 1] }) }
                    else { Write-Host "  '$answer' is not a choice." -ForegroundColor Yellow }
                }
            }
        }
        $tag, $version = Get-Latest
        Write-Step 'Release' $tag
        if ($chosen -contains 'extension') { Install-Extension }
        if ($chosen -contains 'theme') { Install-Theme }
    } finally {
        # An error left a line in progress.
        if ($ui.open) { Write-Host '' }
    }
}
