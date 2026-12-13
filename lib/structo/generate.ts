import { parseGenerateInput, readSeed } from "./validate-request";
import { parseTypeScript } from "./parsers/typescript";
import { parseGo } from "./parsers/go";
import { MockGenerator } from "./generator/engine";
import type { GenerateResult } from "./contract";
import type { ParsedProgram } from "./ir";

/**
 * Parses a type definition and generates mock objects.
 * Accepts the legacy Structo request shape plus optional additive knobs.
 */
export async function generateMock(input: unknown): Promise<GenerateResult> {
  const { seed, seedProvided } = readSeed(input);
  const options = parseGenerateInput(input, seed, seedProvided);

  const program: ParsedProgram =
    options.language === "typescript"
      ? parseTypeScript(options.source)
      : await parseGo(options.source);

  const generator = new MockGenerator(program, options);
  return {
    data: generator.generate(),
    seed,
    language: options.language,
    rootName: program.rootName,
  };
}
