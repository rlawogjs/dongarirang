// CSV 글자를 표(줄과 칸)로 바꿔 주는 작은 도구입니다.
// "통기타, 어쿠스틱"처럼 따옴표 안에 쉼표가 들어 있는 칸도 올바르게 읽습니다.

export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"'; // 따옴표 두 개("")는 따옴표 글자 하나
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  const [header, ...body] = rows.filter((r) => r.some((c) => c !== ""));
  if (!header) return [];

  return body.map((cells) =>
    Object.fromEntries(header.map((key, idx) => [key.trim(), cells[idx] ?? ""])),
  );
}
