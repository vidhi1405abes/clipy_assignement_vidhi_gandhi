import { describe, expect, it } from "vitest";
import { transcribeOpenAICompatible } from "../src/providers/openai.js";
import { normalizeLanguage } from "../src/providers/language.js";
import { audioInput, fakeServer, json, type FakeServer } from "./helpers.js";

describe("normalizeLanguage", () => {
  it.each([
    ["english", "en"],
    ["Chinese", "zh"],
    ["  Spanish ", "es"],
    ["castilian", "es"],
    ["en", "en"],
    ["EN", "en"],
    ["en_us", "en"],
    ["pt-BR", "pt"],
    ["zh-Hans", "zh"],
    ["eng", "en"],
    ["deu", "de"],
    ["ger", "de"],
    ["hin", "hi"],
  ])("%s -> %s", (input, expected) => {
    expect(normalizeLanguage(input)).toBe(expected);
  });

  it.each([[undefined], [null], [""], ["   "], ["unknown"], ["und"], ["klingon"], ["xx"], ["xyz"]])(
    "leaves %s out",
    (input) => {
      expect(normalizeLanguage(input)).toBeUndefined();
    },
  );
});

describe("language in the result", () => {
  let server: FakeServer | undefined;
  const run = async (language: string | undefined) => {
    server = await fakeServer((_req, res) => json(res, { language, segments: [{ start: 0, end: 1, text: "hi" }] }));
    const r = await transcribeOpenAICompatible(await audioInput(2), { baseUrl: `${server.url}/v1/`, apiKey: "k", model: "whisper-1" });
    await server.close();
    return r;
  };

  it("turns a language name into its code", async () => {
    expect((await run("chinese")).language).toBe("zh");
  });

  it("returns no language for a name it cannot map", async () => {
    expect((await run("klingon")).language).toBeUndefined();
  });
});
