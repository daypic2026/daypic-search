import { NEG_EXPECTATION, NONE } from "./constants";

export type ReviewDraft = {
  expectation: string;
  keywords: string[];
  followUps: string[];
  opposite: string[];
  scenes: string[];
  sceneReasons: string[];
};

/** 고객이 터치로 고른 답을 한 단락의 후기 문장으로 정리한다. 고객이 확인·수정한 뒤 저장된다. */
export function composeSummary(d: ReviewDraft): string {
  const neg = d.expectation === NEG_EXPECTATION;
  const realOpp = d.opposite.filter((x) => x !== NONE);
  const head = neg ? `아쉬웠던 점은 "${d.keywords.join('", "')}"예요. ` : `${d.keywords.slice(0, 3).join(". ")}. `;
  const fol = d.followUps.length
    ? neg
      ? `${d.followUps.join(", ")} 그렇게 느꼈어요. `
      : `특히 ${d.followUps.slice(0, 2).map((x) => `"${x}"`).join(", ")} 이런 점이 좋았어요. `
    : "";
  const op = neg
    ? realOpp.length ? `그래도 ${realOpp.slice(0, 2).join(", ")}. ` : ""
    : realOpp.length ? `아쉬웠던 점은 ${realOpp.slice(0, 2).join(", ")}. ` : "딱히 아쉬운 점은 없었어요. ";
  const sc = d.scenes.length
    ? `기억에 남는 장면은 ${d.scenes.slice(0, 3).join(", ")}이에요${d.sceneReasons.length ? `. ${d.sceneReasons.slice(0, 2).join(", ")} 더 좋았어요.` : "."}`
    : "";
  return head + fol + op + sc;
}
