import { Transform } from 'class-transformer';

export function ToNumberArray() {
  return Transform(({ value }) => {
    if (value === undefined || value === null) return [];

    let arr: any[] = [];

    // Nếu đã là array
    if (Array.isArray(value)) {
      arr = value;
    }
    // Nếu là JSON string (ví dụ: "[1,2,3]")
    else if (typeof value === 'string' && value.trim().startsWith('[')) {
      try {
        arr = JSON.parse(value);
      } catch {
        arr = [value];
      }
    }
    // Nếu là string hoặc số đơn
    else {
      arr = [value];
    }

    // Ép toàn bộ phần tử về number, bỏ qua giá trị NaN
    return arr.map((v) => Number(v)).filter((n) => !isNaN(n));
  });
}
