interface PaginationOptions {
  page: number;
  pageSize: number;
}

export function parsePagination(
  page: unknown = "1",
  pageSize: unknown = "25",
): PaginationOptions | undefined {
  if (
    typeof page !== "string" ||
    !/^[1-9]\d*$/.test(page) ||
    !Number.isSafeInteger(Number(page)) ||
    typeof pageSize !== "string" ||
    !/^[1-9]\d*$/.test(pageSize) ||
    !Number.isSafeInteger(Number(pageSize)) ||
    Number(pageSize) > 100
  ) {
    return undefined;
  }

  return { page: Number(page), pageSize: Number(pageSize) };
}

export function paginate<T>(
  items: readonly T[],
  { page, pageSize }: PaginationOptions,
) {
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    total: items.length,
  };
}
