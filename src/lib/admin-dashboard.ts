import { prisma } from "@/db/index";
import { getSession } from "@/lib/cookies";

export type AdminScope = "all" | "hm" | "nmms" | "brte";

export async function getAdminDashboardData(scope: AdminScope = "all") {
  const session = await getSession();
  if (!session || session.role !== "admin") return null;

  const needSchoolSessions = scope === "all" || scope === "hm" || scope === "nmms";
  const needBrteSessions = scope === "all" || scope === "brte";
  const needSchools = scope === "all" || scope === "hm" || scope === "nmms";

  const sessionWhere =
    scope === "hm"
      ? { sessionType: "HM" }
      : scope === "nmms"
        ? { sessionType: { not: "HM" } }
        : {};

  const [
    totalSchools,
    totalSessions,
    totalHmSessions,
    totalNmmsSessions,
    totalBrteSessions,
    totalAttendance,
    presentAttendance,
    sessions,
    brteSessions,
    schools,
    recentAttendance,
    rawSchoolTypes,
    rawBlocks,
    rawBrteBlocks,
  ] = await Promise.all([
    needSchools ? prisma.school.count() : Promise.resolve(0),
    needSchoolSessions ? prisma.session.count({ where: sessionWhere }) : Promise.resolve(0),
    scope === "all" || scope === "hm"
      ? prisma.session.count({ where: { sessionType: "HM" } })
      : Promise.resolve(0),
    scope === "all" || scope === "nmms"
      ? prisma.session.count({ where: { sessionType: { not: "HM" } } })
      : Promise.resolve(0),
    needBrteSessions ? prisma.brteSession.count() : Promise.resolve(0),
    needSchoolSessions ? prisma.attendance.count() : Promise.resolve(0),
    needSchoolSessions
      ? prisma.attendance.count({ where: { status: "present" } })
      : Promise.resolve(0),
    needSchoolSessions
      ? prisma.session.findMany({
          where: sessionWhere,
          include: {
            categoryRules: true,
            schoolTypeRules: true,
            blockRules: true,
            _count: { select: { attendance: true, meetLinks: true } },
          },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
    needBrteSessions
      ? prisma.brteSession.findMany({
          include: {
            blockRules: true,
            _count: { select: { attendance: true } },
          },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
    needSchools
      ? prisma.school.findMany({
          include: { headOfSchool: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    scope === "all"
      ? prisma.attendance.findMany({
          include: {
            teacher: { select: { name: true, mobile: true, schoolUdise: true } },
            session: { select: { title: true, sessionDate: true } },
          },
          orderBy: { markedAt: "desc" },
          take: 100,
        })
      : Promise.resolve([]),
    needSchools
      ? prisma.school.findMany({
          where: { schoolType: { not: null } },
          select: { schoolType: true },
          distinct: ["schoolType"],
          orderBy: { schoolType: "asc" },
        })
      : Promise.resolve([]),
    needSchools
      ? prisma.school.findMany({
          where: { block: { not: null } },
          select: { block: true },
          distinct: ["block"],
          orderBy: { block: "asc" },
        })
      : Promise.resolve([]),
    needBrteSessions
      ? prisma.brte.findMany({
          where: { block: { not: null } },
          select: { block: true },
          distinct: ["block"],
          orderBy: { block: "asc" },
        })
      : Promise.resolve([]),
  ]);

  const availableSchoolTypes = rawSchoolTypes
    .map((s) => s.schoolType)
    .filter((s): s is string => Boolean(s));

  const availableBlocks = rawBlocks
    .map((b) => b.block)
    .filter((b): b is string => Boolean(b));

  const availableBrteBlocks = rawBrteBlocks
    .map((b) => b.block)
    .filter((b): b is string => Boolean(b));

  const overallRate =
    totalAttendance > 0 ? Math.round((presentAttendance / totalAttendance) * 100) : 0;

  return {
    adminName: session.name ?? "System Admin",
    availableSchoolTypes,
    availableBlocks,
    availableBrteBlocks,
    stats: {
      totalSchools,
      totalSessions,
      totalHmSessions,
      totalNmmsSessions,
      totalBrteSessions,
      overallRate,
    },
    initialSessions: sessions.map((s) => ({
      ...s,
      sessionDate: s.sessionDate.toISOString(),
      startTime: s.startTime ? s.startTime.toISOString() : null,
      endTime: s.endTime ? s.endTime.toISOString() : null,
      createdAt: s.createdAt.toISOString(),
    })),
    initialBrteSessions: brteSessions.map((bs) => ({
      ...bs,
      sessionDate: bs.sessionDate.toISOString(),
      startTime: bs.startTime ? bs.startTime.toISOString() : null,
      endTime: bs.endTime ? bs.endTime.toISOString() : null,
      createdAt: bs.createdAt.toISOString(),
    })),
    initialSchools: schools.map((sc) => ({
      ...sc,
      createdAt: sc.createdAt.toISOString(),
      updatedAt: sc.updatedAt.toISOString(),
      headOfSchool: sc.headOfSchool
        ? {
            ...sc.headOfSchool,
            createdAt: sc.headOfSchool.createdAt.toISOString(),
            updatedAt: sc.headOfSchool.updatedAt.toISOString(),
            lastAdminUpdate: sc.headOfSchool.lastAdminUpdate
              ? sc.headOfSchool.lastAdminUpdate.toISOString()
              : null,
          }
        : null,
    })),
    initialAttendance: recentAttendance.map((a) => ({
      ...a,
      markedAt: a.markedAt ? a.markedAt.toISOString() : null,
      session: {
        ...a.session,
        sessionDate: a.session.sessionDate.toISOString(),
      },
    })),
  };
}
