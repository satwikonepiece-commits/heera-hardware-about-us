import ts from "typescript";

// Keep the existing browser scripts classic so their execution order is unchanged.
export function compileBrowserScript(source: string, fileName: string) {
  return ts.transpileModule(source, {
    fileName,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleDetection: ts.ModuleDetectionKind.Legacy,
      alwaysStrict: false,
    },
  }).outputText;
}
