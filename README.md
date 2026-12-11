# Obfuscator - Examples

Example builds of the same Unity 6 test project, each built once without and once with the GuardingPearSoftware Obfuscator. Use them to compare what an attacker sees in a plain build versus an obfuscated one.

> **Want this protection for your own game?** Get the Obfuscator here: **[guardingpearsoftware.com/product/obfuscator](https://www.guardingpearsoftware.com/product/obfuscator)**

## Builds

| Folder | Platform | Scripting backend | Obfuscated |
| --- | --- | --- | --- |
| `Windows_Mono` | Windows x64 | Mono | No |
| `Windows_Mono_Obfuscated` | Windows x64 | Mono | Yes |
| `Windows_IL2CPP` | Windows x64 | IL2CPP | No |
| `Windows_IL2CPP_Obfuscated` | Windows x64 | IL2CPP | Yes |
| `Web` | Web (WebGL) | IL2CPP | No |
| `Web_Obfuscated` | Web (WebGL) | IL2CPP | Yes |

### Windows Mono

The game code ships as .NET assemblies in `Obfuscator_Test_6000.2_2_Data\Managed\`. Open `Assembly-CSharp.dll` from both folders in a decompiler such as ILSpy or dnSpy to compare the readable original against the obfuscated version.

### Windows IL2CPP

The game code is compiled to native code in `GameAssembly.dll`, with type and member names stored in `Obfuscator_Test_6000.2_2_Data\il2cpp_data\Metadata\global-metadata.dat`. Compare the two builds with an IL2CPP dumper. The `..._BackUpThisFolder_ButDontShipItWithYourGame` folder holds the generated C++ and the managed assemblies from before IL2CPP conversion, which is handy for comparison but is not part of a shipped game.

### Web

The game code is compiled to WebAssembly in `Build\*.wasm`, with the IL2CPP metadata packed into `Build\*.data`.

## Running the builds

### Windows

Start `Obfuscator_Test_6000.2_2.exe` in the build folder.

### Web

A Web build cannot be opened straight from disk, it has to be served over HTTP. Each Web folder contains a small server script for that (`serve.ps1`, which starts `serve.js`). It requires [Node.js](https://nodejs.org/) on your `PATH`.

With PowerShell 7 (`pwsh`):

```powershell
cd Web            # or Web_Obfuscated
pwsh ./serve.ps1
```

With Windows PowerShell:

```powershell
cd Web            # or Web_Obfuscated
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

This serves the build on <http://localhost:8080/> and opens it in your default browser. Press `Ctrl+C` to stop the server.

Options:

| Parameter | Default | Description |
| --- | --- | --- |
| `-Port <number>` | `8080` | Port to listen on. |
| `-NoBrowser` | off | Do not open the browser automatically. |

To run both Web builds side by side, give the second one a different port:

```powershell
pwsh ./Web/serve.ps1
pwsh ./Web_Obfuscated/serve.ps1 -Port 8081
```

You can also skip PowerShell and call Node directly: `node serve.js 8080`.
