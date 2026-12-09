const get = async <Data = unknown>(url: string): Promise<Data> => {
  const response = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json() as Promise<Data>;
};

export const http = { get };
