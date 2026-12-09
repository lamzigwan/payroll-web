const parseError = async (response: Response): Promise<string> => {
  try {
    const data = (await response.json()) as { message?: string };
    if (data?.message) return data.message;
  } catch {
    // fallback to HTTP status
  }
  return `请求失败 (HTTP ${response.status})`;
};

const get = async <Data = unknown>(url: string): Promise<Data> => {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<Data>;
};

const postForm = async <Data = unknown>(url: string, body: FormData): Promise<Data> => {
  const response = await fetch(url, {
    method: "POST",
    cache: "no-store",
    headers: { Accept: "application/json" },
    body,
  });
  if (!response.ok) throw new Error(await parseError(response));
  return response.json() as Promise<Data>;
};

const postBlob = async (url: string, body: unknown): Promise<{ blob: Blob; fileName: string }> => {
  const response = await fetch(url, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await parseError(response));

  const disposition = response.headers.get("Content-Disposition") ?? "";
  let fileName = "工资表.xlsx";
  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    fileName = decodeURIComponent(utf8Match[1]);
  }
  const blob = await response.blob();
  return { blob, fileName };
};

export const http = { get, postForm, postBlob };
