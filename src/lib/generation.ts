import "server-only";
import { api } from "./api";
import type { Job, ServiceDefinition } from "./generation-types";

export * from "./generation-types";

const RETIRED_SERVICE = "content_optimization";

export async function getCatalog(): Promise<ServiceDefinition[]> {
  const { services } = await api<{ services: ServiceDefinition[] }>(
    "/generation/catalog",
  );
  return services.filter(service => service.id !== RETIRED_SERVICE);
}

export async function getJobs(): Promise<Job[]> {
  const { jobs } = await api<{ jobs: Job[] }>("/generation/jobs");
  return jobs.filter(job => job.service !== RETIRED_SERVICE);
}

export function getJob(id: string): Promise<Job> {
  return api<Job>(`/generation/jobs/${id}`);
}
