/**
 * How each language calls Sightline: run the CLI, read its JSON report, loop over sites, call the HTTP API.
 * Sightline is a Node.js program, so other languages start it as a child process or use HTTP.
 */
export const PACKAGE = '@zubair-hussain/sightline';
/** Your own server: the public one on sightaud.com only answers the website. */
export const API = 'http://localhost:3000/api/audit';

export interface Language {
  slug: string;
  name: string;
  /** Code fence and file extension. */
  fence: string;
  file: string;
  /** What to install besides Node.js 20+. */
  needs: string;
  /** How to start the file. */
  start: string;
  run(args: string[]): string;
  report(args: string[], status: string): string;
  many(sites: string[], options: string[]): string;
  http(body: string): string;
}

const dq = (items: string[]) => items.map((s) => JSON.stringify(s)).join(', ');
const sq = (items: string[]) => items.map((s) => `'${s}'`).join(', ');
const base = (args: string[]) => ['-y', PACKAGE, ...args];
const withJson = (args: string[]) => [...base(args), '--json', 'report.json'];
const L = (...lines: string[]) => lines.join('\n');

function node(slug: 'typescript' | 'javascript'): Language {
  const ts = slug === 'typescript';
  const exec = "process.platform === 'win32'\n  ? spawnSync('cmd', ['/c', 'npx', ...args], { stdio: 'inherit' })\n  : spawnSync('npx', args, { stdio: 'inherit' })";
  const imports = L("import { spawnSync } from 'node:child_process';");
  return {
    slug, name: ts ? 'TypeScript' : 'JavaScript', fence: ts ? 'ts' : 'js', file: ts ? 'audit.mts' : 'audit.mjs',
    needs: ts ? 'Node.js 22.18 or newer (runs .mts files directly).' : 'Nothing else.',
    start: ts ? 'node audit.mts' : 'node audit.mjs',
    run: (args) => L(imports, '', `const args = [${sq(base(args))}];`, `const { status } = ${exec};`, 'process.exit(status ?? 2);'),
    report: (args, status) => L(imports, "import { readFileSync } from 'node:fs';", '', `const args = [${sq(withJson(args))}];`, `${exec};`, '',
      ts ? 'interface Check { title: string; status: string; fix: string }' : '',
      ts ? 'interface Report { score: number | null; categories: Record<string, { checks: Check[] }> }' : '',
      `const report${ts ? ': Report' : ''} = JSON.parse(readFileSync('report.json', 'utf8'));`,
      "console.log('Score', report.score);",
      'for (const [name, category] of Object.entries(report.categories)) {',
      `  for (const check of category.checks.filter((c) => c.status === '${status}')) console.log(name, check.title, '-', check.fix);`,
      '}').replace(/\n\n\n+/g, '\n\n'),
    many: (sites, options) => L(imports, '', 'let failed = 0;', `for (const site of [${sq(sites)}]) {`, `  const args = ['-y', '${PACKAGE}', site, ${sq(options)}];`, `  const { status } = ${exec};`, "  console.log(site, 'exit code', status);", '  if (status !== 0) failed++;', '}', 'process.exit(failed ? 1 : 0);'),
    http: (body) => L(`const response = await fetch('${API}', {`, "  method: 'POST',", "  headers: { 'content-type': 'application/json' },", `  body: JSON.stringify(${body}),`, '});', "if (!response.ok) throw new Error(`HTTP ${response.status}`);", "const lines = (await response.text()).trim().split('\\n');", 'const last = JSON.parse(lines.at(-1)' + (ts ? '!' : '') + ');', "if (last.type !== 'report') throw new Error(last.error);", "console.log('Score', last.report.score);"),
  };
}

const python: Language = {
  slug: 'python', name: 'Python', fence: 'python', file: 'audit.py', needs: 'Python 3.8 or newer, standard library only.', start: 'python audit.py',
  run: (args) => L('import shutil', 'import subprocess', 'import sys', '', `result = subprocess.run([shutil.which("npx"), ${dq(base(args))}])`, 'sys.exit(result.returncode)'),
  report: (args, status) => L('import json', 'import shutil', 'import subprocess', 'import sys', '', 'sys.stdout.reconfigure(encoding="utf-8")', `subprocess.run([shutil.which("npx"), ${dq(withJson(args))}])`, '', 'with open("report.json", encoding="utf-8") as f:', '    report = json.load(f)', 'print("Score", report["score"])', 'for name, category in report["categories"].items():', '    for check in category["checks"]:', `        if check["status"] == "${status}":`, '            print(name, check["title"], "-", check["fix"])'),
  many: (sites, options) => L('import shutil', 'import subprocess', 'import sys', '', 'failed = 0', `for site in [${dq(sites)}]:`, `    code = subprocess.run([shutil.which("npx"), "-y", "${PACKAGE}", site, ${dq(options)}]).returncode`, '    print(site, "exit code", code)', '    failed += code != 0', 'sys.exit(1 if failed else 0)'),
  http: (body) => L('import json', 'import urllib.request', '', 'request = urllib.request.Request(', `    "${API}",`, `    data=json.dumps(${body}).encode(),`, '    headers={"content-type": "application/json", "user-agent": "sightline-example"},', ')', 'with urllib.request.urlopen(request, timeout=90) as response:', '    last = json.loads(response.read().decode().strip().split("\\n")[-1])', 'if last["type"] != "report":', '    raise SystemExit(last["error"])', 'print("Score", last["report"]["score"])'),
};

const bash: Language = {
  slug: 'bash', name: 'Bash', fence: 'bash', file: 'audit.sh', needs: 'curl for the API and jq for reading JSON.', start: 'bash audit.sh',
  run: (args) => L('#!/usr/bin/env bash', `npx ${base(args).map((a) => (a.startsWith('-') ? a : `'${a}'`)).join(' ')}`, 'echo "exit code $?"'),
  report: (args, status) => L('#!/usr/bin/env bash', `npx -y '${PACKAGE}' ${withJson(args).slice(2).map((a) => `'${a}'`).join(' ')}`, "jq -r '.score' report.json", `jq -r '.categories | to_entries[] | .key as $name | .value.checks[] | select(.status == "${status}") | "\\($name) \\(.title) - \\(.fix)"' report.json`),
  many: (sites, options) => L('#!/usr/bin/env bash', 'failed=0', `for site in ${sites.map((s) => `'${s}'`).join(' ')}; do`, `  npx -y '${PACKAGE}' "$site" ${options.join(' ')} || failed=1`, 'done', 'exit $failed'),
  http: (body) => L('#!/usr/bin/env bash', `curl -sS --fail -X POST '${API}' \\`, "  -H 'content-type: application/json' \\", `  -d '${body}' | tail -n 1 | jq '.report.score // .error'`),
};

const powershell: Language = {
  slug: 'powershell', name: 'PowerShell', fence: 'powershell', file: 'audit.ps1', needs: 'Windows PowerShell 5.1 or PowerShell 7.', start: 'powershell -ExecutionPolicy Bypass -File audit.ps1',
  run: (args) => L(`npx ${base(args).map((a) => (a.startsWith('-') ? a : `'${a}'`)).join(' ')}`, 'exit $LASTEXITCODE'),
  report: (args, status) => L(`npx -y '${PACKAGE}' ${withJson(args).slice(2).map((a) => `'${a}'`).join(' ')}`, '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8', '$report = Get-Content report.json -Raw -Encoding UTF8 | ConvertFrom-Json', '"Score $($report.score)"', 'foreach ($category in $report.categories.PSObject.Properties) {', `  $category.Value.checks | Where-Object status -eq '${status}' |`, '    ForEach-Object { "$($category.Name) $($_.title) - $($_.fix)" }', '}'),
  many: (sites, options) => L('$failed = 0', `foreach ($site in ${sq(sites)}) {`, `  npx -y '${PACKAGE}' $site ${options.join(' ')}`, '  if ($LASTEXITCODE -ne 0) { $failed = 1 }', '}', 'exit $failed'),
  http: (body) => L(`$body = '${body}'`, `$response = Invoke-WebRequest -Uri '${API}' -Method Post -ContentType 'application/json' -Body $body -UseBasicParsing`, '# This content type arrives as bytes, not text.', '$text = [System.Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())', "$last = $text.Trim().Split(\"`n\")[-1] | ConvertFrom-Json", 'if ($last.type -ne \'report\') { throw $last.error }', '"Score $($last.report.score)"'),
};

const perl: Language = {
  slug: 'perl', name: 'Perl', fence: 'perl', file: 'audit.pl', needs: 'Perl 5.14 or newer; JSON::PP and HTTP::Tiny ship with it (HTTPS also needs IO::Socket::SSL).', start: 'perl audit.pl',
  run: (args) => L('use strict;', 'use warnings;', '', `system('npx', ${sq(base(args))});`, 'exit($? >> 8);'),
  report: (args, status) => L('use strict;', 'use warnings;', 'use JSON::PP;', '', "binmode STDOUT, ':encoding(UTF-8)';", `system('npx', ${sq(withJson(args))});`, "open my $fh, '<:raw', 'report.json' or die $!;", 'my $report = decode_json(do { local $/; <$fh> });', 'print "Score $report->{score}\\n";', 'for my $name (sort keys %{ $report->{categories} }) {', '    for my $check (@{ $report->{categories}{$name}{checks} }) {', `        print "$name $check->{title} - $check->{fix}\\n" if $check->{status} eq '${status}';`, '    }', '}'),
  many: (sites, options) => L('use strict;', 'use warnings;', '', 'my $failed = 0;', `for my $site (${sq(sites)}) {`, `    system('npx', '-y', '${PACKAGE}', $site, ${sq(options)});`, '    $failed = 1 if $? != 0;', '}', 'exit $failed;'),
  http: (body) => L('use strict;', 'use warnings;', 'use HTTP::Tiny;', 'use JSON::PP;', '', `my $response = HTTP::Tiny->new(timeout => 90)->post('${API}', {`, "    headers => { 'content-type' => 'application/json' },", `    content => '${body}',`, '});', 'die "HTTP $response->{status}\\n" unless $response->{success};', 'my @lines = split /\\n/, $response->{content};', 'my $last = decode_json($lines[-1]);', 'die "$last->{error}\\n" unless $last->{type} eq \'report\';', 'print "Score $last->{report}{score}\\n";'),
};

const java: Language = {
  slug: 'java', name: 'Java', fence: 'java', file: 'Audit.java', needs: 'Java 17 or newer. Reading JSON uses Jackson (com.fasterxml.jackson.core:jackson-databind).', start: 'java Audit.java  (add -cp with the Jackson jars when reading JSON)',
  run: (args) => javaMain(L(`        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";`, `        int code = new ProcessBuilder(npx, ${dq(base(args))}).inheritIO().start().waitFor();`, '        System.exit(code);')),
  report: (args, status) => javaMain(L(`        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";`, `        new ProcessBuilder(npx, ${dq(withJson(args))}).inheritIO().start().waitFor();`, '        var report = new ObjectMapper().readTree(new File("report.json"));', '        System.out.println("Score " + report.get("score"));', '        for (var category : report.get("categories"))', '            for (var check : category.get("checks"))', `                if (check.get("status").asText().equals("${status}"))`, '                    System.out.println(check.get("title").asText() + " - " + check.get("fix").asText());'), ['com.fasterxml.jackson.databind.ObjectMapper', 'java.io.File']),
  many: (sites, options) => javaMain(L(`        var npx = System.getProperty("os.name").startsWith("Windows") ? "npx.cmd" : "npx";`, '        int failed = 0;', `        for (var site : new String[] { ${dq(sites)} }) {`, `            int code = new ProcessBuilder(npx, "-y", "${PACKAGE}", site, ${dq(options)}).inheritIO().start().waitFor();`, '            if (code != 0) failed = 1;', '        }', '        System.exit(failed);')),
  http: (body) => javaMain(L(`        var request = HttpRequest.newBuilder(URI.create("${API}"))`, '            .header("content-type", "application/json")', `            .POST(HttpRequest.BodyPublishers.ofString(${JSON.stringify(body)})).build();`, '        var text = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body();', '        var lines = text.strip().split("\\n");', '        System.out.println(lines[lines.length - 1]);'), ['java.net.URI', 'java.net.http.HttpClient', 'java.net.http.HttpRequest', 'java.net.http.HttpResponse']),
};
function javaMain(body: string, imports: string[] = []): string {
  return L(...imports.map((i) => `import ${i};`), imports.length ? '' : '// Audit.java', 'public class Audit {', '    public static void main(String[] args) throws Exception {', body, '    }', '}');
}

const csharp: Language = {
  slug: 'csharp', name: 'C#', fence: 'csharp', file: 'Program.cs', needs: '.NET 8 or newer.', start: 'dotnet run',
  run: (args) => L('using System.Diagnostics;', '', 'var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";', `var process = Process.Start(npx, new[] { ${dq(base(args))} });`, 'process.WaitForExit();', 'return process.ExitCode;'),
  report: (args, status) => L('using System.Diagnostics;', 'using System.Text.Json;', '', 'var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";', `Process.Start(npx, new[] { ${dq(withJson(args))} }).WaitForExit();`, '', 'using var doc = JsonDocument.Parse(File.ReadAllText("report.json"));', 'Console.WriteLine($"Score {doc.RootElement.GetProperty("score")}");', 'foreach (var category in doc.RootElement.GetProperty("categories").EnumerateObject())', '    foreach (var check in category.Value.GetProperty("checks").EnumerateArray())', `        if (check.GetProperty("status").GetString() == "${status}")`, '            Console.WriteLine($"{category.Name} {check.GetProperty("title")} - {check.GetProperty("fix")}");'),
  many: (sites, options) => L('using System.Diagnostics;', '', 'var npx = OperatingSystem.IsWindows() ? "npx.cmd" : "npx";', 'var failed = 0;', `foreach (var site in new[] { ${dq(sites)} })`, '{', `    var process = Process.Start(npx, new[] { "-y", "${PACKAGE}", site, ${dq(options)} });`, '    process.WaitForExit();', '    if (process.ExitCode != 0) failed = 1;', '}', 'return failed;'),
  http: (body) => L('using System.Text;', '', 'using var client = new HttpClient();', `var content = new StringContent(${JSON.stringify(body)}, Encoding.UTF8, "application/json");`, `var response = await client.PostAsync("${API}", content);`, 'response.EnsureSuccessStatusCode();', 'var lines = (await response.Content.ReadAsStringAsync()).Trim().Split(\'\\n\');', 'Console.WriteLine(lines[^1]);'),
};

const go: Language = {
  slug: 'go', name: 'Go', fence: 'go', file: 'main.go', needs: 'Go 1.21 or newer, standard library only.', start: 'go run main.go',
  run: (args) => L('package main', '', 'import (', '\t"os"', '\t"os/exec"', ')', '', 'func main() {', `\tcmd := exec.Command("npx", ${dq(base(args))})`, '\tcmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr', '\t_ = cmd.Run()', '\tos.Exit(cmd.ProcessState.ExitCode())', '}'),
  report: (args, status) => L('package main', '', 'import (', '\t"encoding/json"', '\t"fmt"', '\t"os"', '\t"os/exec"', ')', '', 'type report struct {', '\tScore      *int `json:"score"`', '\tCategories map[string]struct {', '\t\tChecks []struct{ Title, Status, Fix string } `json:"checks"`', '\t} `json:"categories"`', '}', '', 'func main() {', `\tcmd := exec.Command("npx", ${dq(withJson(args))})`, '\tcmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr', '\t_ = cmd.Run()', '\tdata, err := os.ReadFile("report.json")', '\tif err != nil {', '\t\tpanic(err)', '\t}', '\tvar r report', '\tif err := json.Unmarshal(data, &r); err != nil {', '\t\tpanic(err)', '\t}', '\tif r.Score != nil {', '\t\tfmt.Println("Score", *r.Score)', '\t}', '\tfor name, category := range r.Categories {', '\t\tfor _, c := range category.Checks {', `\t\t\tif c.Status == "${status}" {`, '\t\t\t\tfmt.Println(name, c.Title, "-", c.Fix)', '\t\t\t}', '\t\t}', '\t}', '}'),
  many: (sites, options) => L('package main', '', 'import (', '\t"os"', '\t"os/exec"', ')', '', 'func main() {', '\tfailed := 0', `\tfor _, site := range []string{${dq(sites)}} {`, `\t\tcmd := exec.Command("npx", "-y", "${PACKAGE}", site, ${dq(options)})`, '\t\tcmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr', '\t\tif cmd.Run() != nil {', '\t\t\tfailed = 1', '\t\t}', '\t}', '\tos.Exit(failed)', '}'),
  http: (body) => L('package main', '', 'import (', '\t"fmt"', '\t"io"', '\t"net/http"', '\t"strings"', ')', '', 'func main() {', `\tres, err := http.Post("${API}", "application/json", strings.NewReader(\`${body}\`))`, '\tif err != nil {', '\t\tpanic(err)', '\t}', '\tdefer res.Body.Close()', '\ttext, _ := io.ReadAll(res.Body)', '\tlines := strings.Split(strings.TrimSpace(string(text)), "\\n")', '\tfmt.Println(lines[len(lines)-1])', '}'),
};

const rustNpx = '    let npx = if cfg!(windows) { "npx.cmd" } else { "npx" };';
const rust: Language = {
  slug: 'rust', name: 'Rust', fence: 'rust', file: 'src/main.rs', needs: 'Rust 1.70 or newer. Reading JSON uses serde_json; HTTP uses ureq 2 with its json feature.', start: 'cargo run',
  run: (args) => L('use std::process::Command;', '', 'fn main() {', rustNpx, `    let status = Command::new(npx).args([${dq(base(args))}]).status().expect("start npx");`, '    std::process::exit(status.code().unwrap_or(2));', '}'),
  report: (args, status) => L('use std::process::Command;', '', 'fn main() {', rustNpx, `    Command::new(npx).args([${dq(withJson(args))}]).status().expect("start npx");`, '    let text = std::fs::read_to_string("report.json").expect("read report");', '    let report: serde_json::Value = serde_json::from_str(&text).expect("valid JSON");', '    println!("Score {}", report["score"]);', '    for (name, category) in report["categories"].as_object().expect("categories") {', '        for check in category["checks"].as_array().expect("checks") {', `            if check["status"] == "${status}" {`, '                println!("{name} {} - {}", check["title"], check["fix"]);', '            }', '        }', '    }', '}'),
  many: (sites, options) => L('use std::process::Command;', '', 'fn main() {', rustNpx, '    let mut failed = 0;', `    for site in [${dq(sites)}] {`, `        let status = Command::new(npx).args(["-y", "${PACKAGE}", site, ${dq(options)}]).status().expect("start npx");`, '        if !status.success() {', '            failed = 1;', '        }', '    }', '    std::process::exit(failed);', '}'),
  http: (body) => L('fn main() -> Result<(), Box<dyn std::error::Error>> {', `    let text = ureq::post("${API}")`, '        .set("content-type", "application/json")', `        .send_string(r#"${body}"#)?`, '        .into_string()?;', '    println!("{}", text.trim().lines().last().unwrap_or_default());', '    Ok(())', '}'),
};

const php: Language = {
  slug: 'php', name: 'PHP', fence: 'php', file: 'audit.php', needs: 'PHP 8 or newer, with allow_url_fopen for the API.', start: 'php audit.php',
  run: (args) => L('<?php', `$command = 'npx ' . implode(' ', array_map('escapeshellarg', [${sq(base(args))}]));`, 'passthru($command, $code);', 'exit($code);'),
  report: (args, status) => L('<?php', `passthru('npx ' . implode(' ', array_map('escapeshellarg', [${sq(withJson(args))}])));`, "$report = json_decode(file_get_contents('report.json'), true, 512, JSON_THROW_ON_ERROR);", 'echo "Score {$report[\'score\']}\\n";', "foreach ($report['categories'] as $name => $category) {", "    foreach ($category['checks'] as $check) {", `        if ($check['status'] === '${status}') {`, '            echo "$name {$check[\'title\']} - {$check[\'fix\']}\\n";', '        }', '    }', '}'),
  many: (sites, options) => L('<?php', '$failed = 0;', `foreach ([${sq(sites)}] as $site) {`, `    passthru('npx ' . implode(' ', array_map('escapeshellarg', ['-y', '${PACKAGE}', $site, ${sq(options)}])), $code);`, '    if ($code !== 0) $failed = 1;', '}', 'exit($failed);'),
  http: (body) => L('<?php', "$context = stream_context_create(['http' => [", "    'method' => 'POST',", "    'header' => 'Content-Type: application/json',", `    'content' => '${body}',`, "    'timeout' => 90,", ']]);', `$text = file_get_contents('${API}', false, $context);`, '$lines = explode("\\n", trim($text));', '$last = json_decode(end($lines), true, 512, JSON_THROW_ON_ERROR);', "echo $last['report']['score'] ?? $last['error'], \"\\n\";"),
};

const ruby: Language = {
  slug: 'ruby', name: 'Ruby', fence: 'ruby', file: 'audit.rb', needs: 'Ruby 3 or newer, standard library only.', start: 'ruby audit.rb',
  run: (args) => L(`system('npx', ${sq(base(args))})`, 'exit($?.exitstatus)'),
  report: (args, status) => L("require 'json'", '', `system('npx', ${sq(withJson(args))})`, "report = JSON.parse(File.read('report.json', encoding: 'utf-8'))", 'puts "Score #{report[\'score\']}"', "report['categories'].each do |name, category|", `  category['checks'].select { |c| c['status'] == '${status}' }.each do |c|`, '    puts "#{name} #{c[\'title\']} - #{c[\'fix\']}"', '  end', 'end'),
  many: (sites, options) => L('failed = false', `[${sq(sites)}].each do |site|`, `  failed = true unless system('npx', '-y', '${PACKAGE}', site, ${sq(options)})`, 'end', 'exit(failed ? 1 : 0)'),
  http: (body) => L("require 'json'", "require 'net/http'", '', `response = Net::HTTP.post(URI('${API}'), '${body}', 'content-type' => 'application/json')`, 'last = JSON.parse(response.body.strip.lines.last)', "puts last.dig('report', 'score') || last['error']"),
};

const kotlinNpx = '    val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"';
const kotlin: Language = {
  slug: 'kotlin', name: 'Kotlin', fence: 'kotlin', file: 'Audit.kt', needs: 'Kotlin 1.9 or newer on Java 17. Reading JSON uses org.json:json.', start: 'kotlinc Audit.kt -include-runtime -d audit.jar && java -jar audit.jar',
  run: (args) => L('fun main() {', kotlinNpx, `    val code = ProcessBuilder(npx, ${dq(base(args))}).inheritIO().start().waitFor()`, '    kotlin.system.exitProcess(code)', '}'),
  report: (args, status) => L('import org.json.JSONObject', 'import java.io.File', '', 'fun main() {', kotlinNpx, `    ProcessBuilder(npx, ${dq(withJson(args))}).inheritIO().start().waitFor()`, '    val report = JSONObject(File("report.json").readText())', '    println("Score ${report.opt("score")}")', '    val categories = report.getJSONObject("categories")', '    for (name in categories.keys()) {', '        val checks = categories.getJSONObject(name).getJSONArray("checks")', '        for (i in 0 until checks.length()) {', '            val c = checks.getJSONObject(i)', `            if (c.getString("status") == "${status}") println("$name \${c.getString("title")} - \${c.getString("fix")}")`, '        }', '    }', '}'),
  many: (sites, options) => L('fun main() {', kotlinNpx, '    var failed = 0', `    for (site in listOf(${dq(sites)})) {`, `        val code = ProcessBuilder(npx, "-y", "${PACKAGE}", site, ${dq(options)}).inheritIO().start().waitFor()`, '        if (code != 0) failed = 1', '    }', '    kotlin.system.exitProcess(failed)', '}'),
  http: (body) => L('import java.net.URI', 'import java.net.http.*', '', 'fun main() {', `    val request = HttpRequest.newBuilder(URI.create("${API}"))`, '        .header("content-type", "application/json")', `        .POST(HttpRequest.BodyPublishers.ofString("""${body}""")).build()`, '    val text = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body()', '    println(text.trim().lines().last())', '}'),
};

const swiftRun = L('func npx(_ arguments: [String]) throws -> Int32 {', '    let process = Process()', '    process.executableURL = URL(fileURLWithPath: "/usr/bin/env")', '    process.arguments = ["npx"] + arguments', '    try process.run()', '    process.waitUntilExit()', '    return process.terminationStatus', '}');
const swift: Language = {
  slug: 'swift', name: 'Swift', fence: 'swift', file: 'audit.swift', needs: 'Swift 5.7 or newer on macOS or Linux.', start: 'swift audit.swift',
  run: (args) => L('import Foundation', '', swiftRun, '', `exit(try npx([${dq(base(args))}]))`),
  report: (args, status) => L('import Foundation', '', swiftRun, '', `_ = try npx([${dq(withJson(args))}])`, 'let data = try Data(contentsOf: URL(fileURLWithPath: "report.json"))', 'let report = try JSONSerialization.jsonObject(with: data) as! [String: Any]', 'print("Score", report["score"] ?? "n/a")', 'for (name, value) in report["categories"] as! [String: [String: Any]] {', '    for check in value["checks"] as! [[String: Any]] where check["status"] as? String == ' + `"${status}" {`, '        print(name, check["title"]!, "-", check["fix"]!)', '    }', '}'),
  many: (sites, options) => L('import Foundation', '', swiftRun, '', 'var failed: Int32 = 0', `for site in [${dq(sites)}] {`, `    if try npx(["-y", "${PACKAGE}", site, ${dq(options)}]) != 0 { failed = 1 }`, '}', 'exit(failed)'),
  http: (body) => L('import Foundation', '#if canImport(FoundationNetworking)', 'import FoundationNetworking', '#endif', '', `var request = URLRequest(url: URL(string: "${API}")!)`, 'request.httpMethod = "POST"', 'request.setValue("application/json", forHTTPHeaderField: "content-type")', `request.httpBody = Data(#"${body}"#.utf8)`, 'let done = DispatchSemaphore(value: 0)', 'URLSession.shared.dataTask(with: request) { data, _, error in', '    let text = String(data: data ?? Data(), encoding: .utf8) ?? ""', '    print(text.split(separator: "\\n").last ?? "\\(String(describing: error))")', '    done.signal()', '}.resume()', 'done.wait()'),
};

const dartRun = L('Future<int> npx(List<String> args) async {', "  final p = await Process.start('npx', args, mode: ProcessStartMode.inheritStdio, runInShell: true);", '  return p.exitCode;', '}');
const dart: Language = {
  slug: 'dart', name: 'Dart', fence: 'dart', file: 'audit.dart', needs: 'Dart 3 or newer.', start: 'dart run audit.dart',
  run: (args) => L("import 'dart:io';", '', dartRun, '', 'Future<void> main() async {', `  exitCode = await npx([${sq(base(args))}]);`, '}'),
  report: (args, status) => L("import 'dart:convert';", "import 'dart:io';", '', dartRun, '', 'Future<void> main() async {', `  await npx([${sq(withJson(args))}]);`, "  final report = jsonDecode(await File('report.json').readAsString()) as Map<String, dynamic>;", "  print('Score ${report['score']}');", "  (report['categories'] as Map<String, dynamic>).forEach((name, category) {", `    for (final c in (category['checks'] as List).where((c) => c['status'] == '${status}')) {`, "      print('$name ${c['title']} - ${c['fix']}');", '    }', '  });', '}'),
  many: (sites, options) => L("import 'dart:io';", '', dartRun, '', 'Future<void> main() async {', `  for (final site in [${sq(sites)}]) {`, `    if (await npx(['-y', '${PACKAGE}', site, ${sq(options)}]) != 0) exitCode = 1;`, '  }', '}'),
  http: (body) => L("import 'dart:convert';", "import 'dart:io';", '', 'Future<void> main() async {', `  final request = await HttpClient().postUrl(Uri.parse('${API}'));`, '  request.headers.contentType = ContentType.json;', `  request.write('${body}');`, '  final response = await request.close();', '  final text = await response.transform(utf8.decoder).join();', "  print(text.trim().split('\\n').last);", '}'),
};

const exRun = (list: string) => `{_, code} = System.cmd(System.find_executable("npx"), ${list}, into: IO.stream())`;
const elixir: Language = {
  slug: 'elixir', name: 'Elixir', fence: 'elixir', file: 'audit.exs', needs: 'Elixir 1.14 or newer. Reading JSON and HTTP use Mix.install.', start: 'elixir audit.exs',
  run: (args) => L(exRun(`[${dq(base(args))}]`), 'System.halt(code)'),
  report: (args, status) => L('Mix.install([:jason])', '', exRun(`[${dq(withJson(args))}]`), 'IO.puts("exit code #{code}")', 'report = "report.json" |> File.read!() |> Jason.decode!()', 'IO.puts("Score #{report["score"]}")', '', 'for {name, category} <- report["categories"], check <- category["checks"], check["status"] == ' + `"${status}" do`, '  IO.puts("#{name} #{check["title"]} - #{check["fix"]}")', 'end'),
  many: (sites, options) => L('codes =', `  for site <- [${dq(sites)}] do`, `    ${exRun(`["-y", "${PACKAGE}", site, ${dq(options)}]`)}`, '    code', '  end', '', 'System.halt(if Enum.all?(codes, &(&1 == 0)), do: 0, else: 1)'),
  http: (body) => L('Mix.install([:req])', '', `response = Req.post!("${API}", body: ~s(${body}), headers: [{"content-type", "application/json"}], receive_timeout: 90_000, decode_body: false)`, 'response.body |> String.trim() |> String.split("\\n") |> List.last() |> IO.puts()'),
};

const rCall = (items: string) => `code <- system2("npx", shQuote(c(${items})))`;
const r: Language = {
  slug: 'r', name: 'R', fence: 'r', file: 'audit.R', needs: 'R 4 or newer. Reading JSON uses jsonlite; HTTP uses httr2.', start: 'Rscript audit.R',
  run: (args) => L(rCall(dq(base(args))), 'quit(status = code)'),
  report: (args, status) => L('library(jsonlite)', '', rCall(dq(withJson(args))), 'report <- fromJSON("report.json", simplifyVector = FALSE)', 'cat("Score", report$score, "\\n")', 'for (name in names(report$categories)) {', '  for (check in report$categories[[name]]$checks) {', `    if (check$status == "${status}") cat(name, check$title, "-", check$fix, "\\n")`, '  }', '}'),
  many: (sites, options) => L('failed <- 0', `for (site in c(${dq(sites)})) {`, `  ${rCall(`"-y", "${PACKAGE}", site, ${dq(options)}`)}`, '  if (code != 0) failed <- 1', '}', 'quit(status = failed)'),
  http: (body) => L('library(httr2)', '', `response <- request("${API}") |>`, `  req_body_raw('${body}', "application/json") |>`, '  req_timeout(90) |>', '  req_perform()', 'lines <- strsplit(trimws(resp_body_string(response)), "\\n")[[1]]', 'cat(tail(lines, 1), "\\n")'),
};

const luaCmd = (args: string[]) => `npx ${args.map((a) => (a.startsWith('-') ? a : `"${a}"`)).join(' ')}`;
const lua: Language = {
  slug: 'lua', name: 'Lua', fence: 'lua', file: 'audit.lua', needs: 'Lua 5.3 or newer. Reading JSON uses dkjson; HTTP uses the curl program.', start: 'lua audit.lua',
  run: (args) => L(`local ok, _, code = os.execute('${luaCmd(base(args))}')`, 'os.exit(code)'),
  report: (args, status) => L('local json = require("dkjson")', '', `os.execute('${luaCmd(withJson(args))}')`, 'local file = assert(io.open("report.json", "r"))', 'local report = json.decode(file:read("a"))', 'file:close()', 'print("Score", report.score)', 'for name, category in pairs(report.categories) do', '  for _, check in ipairs(category.checks) do', `    if check.status == "${status}" then print(name, check.title, "-", check.fix) end`, '  end', 'end'),
  many: (sites, options) => L('local failed = 0', `for _, site in ipairs({ ${dq(sites)} }) do`, `  local ok = os.execute('npx -y "${PACKAGE}" "' .. site .. '" ${options.join(' ')}')`, '  if not ok then failed = 1 end', 'end', 'os.exit(failed)'),
  http: (body) => L(`local body = [[${body}]]`, 'local file = assert(io.open("body.json", "w"))', 'file:write(body)', 'file:close()', `local pipe = assert(io.popen('curl -sS -X POST "${API}" -H "content-type: application/json" -d @body.json'))`, 'local last', 'for line in pipe:lines() do last = line end', 'pipe:close()', 'print(last)'),
};

const jvmNpx = 'val npx = if (System.getProperty("os.name").startsWith("Windows")) "npx.cmd" else "npx"';
const scala: Language = {
  slug: 'scala', name: 'Scala', fence: 'scala', file: 'audit.scala', needs: 'Scala CLI with Scala 3. Reading JSON uses uPickle (ujson).', start: 'scala-cli run audit.scala',
  run: (args) => L('import scala.sys.process.*', '', '@main def audit(): Unit =', `  ${jvmNpx}`, `  sys.exit(Seq(npx, ${dq(base(args))}).!)`),
  report: (args, status) => L('//> using dep com.lihaoyi::upickle:3.3.1', 'import scala.sys.process.*', '', '@main def audit(): Unit =', `  ${jvmNpx}`, `  Seq(npx, ${dq(withJson(args))}).!`, '  val source = scala.io.Source.fromFile("report.json", "UTF-8")', '  val report = ujson.read(source.mkString)', '  source.close()', '  println(s"Score ${report("score")}")', '  for', '    (name, category) <- report("categories").obj', '    check <- category("checks").arr', `    if check("status").str == "${status}"`, '  do println(s"$name ${check("title").str} - ${check("fix").str}")'),
  many: (sites, options) => L('import scala.sys.process.*', '', '@main def audit(): Unit =', `  ${jvmNpx}`, `  val codes = Seq(${dq(sites)}).map { site =>`, `    Seq(npx, "-y", "${PACKAGE}", site, ${dq(options)}).!`, '  }', '  sys.exit(if codes.forall(_ == 0) then 0 else 1)'),
  http: (body) => L('import java.net.URI', 'import java.net.http.*', '', '@main def audit(): Unit =', `  val request = HttpRequest.newBuilder(URI.create("${API}"))`, '    .header("content-type", "application/json")', `    .POST(HttpRequest.BodyPublishers.ofString("""${body}""")).build()`, '  val text = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString()).body()', '  println(text.trim.split("\\n").last)'),
};

const groovyNpx = "def npx = System.getProperty('os.name').startsWith('Windows') ? 'npx.cmd' : 'npx'";
const groovy: Language = {
  slug: 'groovy', name: 'Groovy', fence: 'groovy', file: 'audit.groovy', needs: 'Groovy 4 or newer. Also works inside a Jenkins script step.', start: 'groovy audit.groovy',
  run: (args) => L(groovyNpx, `def process = new ProcessBuilder(npx, ${sq(base(args))}).inheritIO().start()`, 'System.exit(process.waitFor())'),
  report: (args, status) => L('import groovy.json.JsonSlurper', '', groovyNpx, `new ProcessBuilder(npx, ${sq(withJson(args))}).inheritIO().start().waitFor()`, "def report = new JsonSlurper().parse(new File('report.json'), 'UTF-8')", 'println "Score ${report.score}"', 'report.categories.each { name, category ->', `    category.checks.findAll { it.status == '${status}' }.each { println "$name \${it.title} - \${it.fix}" }`, '}'),
  many: (sites, options) => L(groovyNpx, 'def failed = 0', `[${sq(sites)}].each { site ->`, `    def code = new ProcessBuilder(npx, '-y', '${PACKAGE}', site, ${sq(options)}).inheritIO().start().waitFor()`, '    if (code != 0) failed = 1', '}', 'System.exit(failed)'),
  http: (body) => L(`def connection = new URL('${API}').openConnection()`, "connection.requestMethod = 'POST'", "connection.setRequestProperty('content-type', 'application/json')", 'connection.doOutput = true', `connection.outputStream.withWriter { it << '${body}' }`, 'println connection.inputStream.text.trim().readLines().last()'),
};

export const LANGUAGES: Language[] = [node('typescript'), node('javascript'), python, java, csharp, go, rust, php, ruby, kotlin, swift, dart, elixir, perl, r, lua, bash, powershell, scala, groovy];

/** Languages whose examples the test suite parses with the real interpreter. The others are reviewed by hand only. */
export const SYNTAX_CHECKED = ['typescript', 'javascript', 'python', 'perl', 'bash', 'powershell'];
