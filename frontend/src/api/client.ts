export type HealthReport = {
  status: "ok" | "degraded";
  database: "up" | "down";
};

const baseUrl = import.meta.env.VITE_API_URL ?? "";

export async function getHealth(): Promise<HealthReport> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}/api/health`);
  } catch {
    throw new Error("The API is not running. Start the backend on port 4000.");
  }

  if (!response.ok && response.status !== 503) {
    throw new Error(`The API responded with status ${response.status}.`);
  }

  return response.json() as Promise<HealthReport>;
}
