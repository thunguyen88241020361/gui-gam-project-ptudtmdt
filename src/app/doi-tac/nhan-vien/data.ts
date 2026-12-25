import { prisma } from "@/lib/prisma";
import type { CaregiverFormValues } from "./CaregiverForm";

const hhmm = (t: Date) => `${String(t.getUTCHours()).padStart(2, "0")}:${String(t.getUTCMinutes()).padStart(2, "0")}`;

export async function getProviderServices(providerId: string) {
  const rows = await prisma.service.findMany({
    where: { providerId },
    orderBy: [{ status: "asc" }, { name: "asc" }],
    select: { id: true, name: true, status: true },
  });
  return rows.map((s) => ({ id: s.id, name: s.name, hidden: s.status !== "ACTIVE" }));
}

export const EMPTY_CAREGIVER: CaregiverFormValues = {
  fullName: "",
  gender: "",
  birthYear: "",
  yearsExperience: "0",
  phone: "",
  avatarUrl: "",
  bio: "",
  skills: "",
  certificates: "",
  serviceIds: [],
  availability: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, start: "08:00", end: "17:00" })),
};

export async function getCaregiverFormValues(id: string, providerId: string): Promise<CaregiverFormValues | null> {
  const c = await prisma.caregiver.findFirst({
    where: { id, providerId },
    include: { services: { select: { serviceId: true } }, availability: { orderBy: [{ weekday: "asc" }, { startTime: "asc" }] } },
  });
  if (!c) return null;
  return {
    id: c.id,
    fullName: c.fullName,
    gender: c.gender,
    birthYear: c.birthYear ? String(c.birthYear) : "",
    yearsExperience: String(c.yearsExperience),
    phone: c.phone ?? "",
    avatarUrl: c.avatarUrl ?? "",
    bio: c.bio ?? "",
    skills: c.skills.join("\n"),
    certificates: c.certificates.join("\n"),
    serviceIds: c.services.map((s) => s.serviceId),
    availability: c.availability.map((a) => ({ weekday: a.weekday, start: hhmm(a.startTime), end: hhmm(a.endTime) })),
  };
}
