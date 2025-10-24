export const convertRowToLabel = (rowIndex: number): string => {
  return String.fromCharCode(65 + rowIndex);
};

export const capitalizeFirstLetter = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
