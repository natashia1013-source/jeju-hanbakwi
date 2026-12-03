import { describe, expect, it } from "vitest";
import { getMessages, LANGS, parseLang, themeLabel } from "./i18n";
import { BRAND } from "./brand";
const THEMES = ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"];

describe("parseLang", () => {
  it("지원하는 언어 코드는 그대로", () => expect(parseLang("ja")).toBe("ja"));
  it("없거나 모르는 값은 한국어", () => {
    expect(parseLang(null)).toBe("ko");
    expect(parseLang("fr")).toBe("ko");
  });
});

describe("getMessages", () => {
  it("메뉴 이름이 언어마다 있다", () => expect(getMessages("ja").nav.myth).toBe("神話の旅"));
  it("한국어 서비스 이름은 brand.ts 와 같다", () => expect(getMessages("ko").brandName).toBe(BRAND.name));
  it("개수 문구를 언어마다 만든다", () => {
    expect(getMessages("ko").totalCount(3)).toBe("총 3곳");
    expect(getMessages("en").totalCount(3)).toBe("3 places");
  });
});

describe("themeLabel", () => {
  it("한국어는 원래 이름", () => expect(themeLabel("ko", "바다")).toBe("바다"));
  it("다른 언어는 번역 이름", () => expect(themeLabel("es", "바다")).toBe("Mar"));
  it("한국어 말고 모든 언어가 테마 12개를 다 번역했다", () => {
    for (const { code } of LANGS.filter((l) => l.code !== "ko")) {
      for (const theme of THEMES) expect(getMessages(code).themes[theme], `${code} ${theme}`).toBeTruthy();
    }
  });
});
