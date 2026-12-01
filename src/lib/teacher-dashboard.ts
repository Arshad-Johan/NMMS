import { prisma } from "@/db/index";
import { getSession } from "@/lib/cookies";

export type MeetingPortalType = "HM" | "NMMS";

export async function isTeacherSessionReady(teacherId: string): Promise<boolean> {
  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    select: {
      isActive: true,
      school: {
        select: {
          isActive: true,
          headOfSchool: {
            select: { name: true, mobile: true },
          },
        },
      },
    },
  });

  if (!teacher || !teacher.isActive || !teacher.school.isActive) return false;
  return Boolean(
    teacher.school.headOfSchool?.name?.trim() &&
      teacher.school.headOfSchool?.mobile?.trim(),
  );
}

export async function getTeacherDashboardData(meetingType?: MeetingPortalType) {
  const session = await getSession();
  if (!session || session.role !== "teacher") return null;

  const teacher = await prisma.teacher.findUnique({
    where: { id: session.id },
    include: {
      school: {
        select: {
          name: true,
          udise: true,
          block: true,
          educationDistrict: true,
          categoryType: true,
          schoolType: true,
          headOfSchool: true,
        },
      },
    },
  });

  if (!teacher) return null;

  // Enforce mandatory HM / Incharge registration
  if (
    !teacher.school.headOfSchool?.name?.trim() ||
    !teacher.school.headOfSchool?.mobile?.trim()
  ) {
    return null;
  }

  const teacherId = teacher.id;
  const categoryType = teacher.school.categoryType;
  const schoolType = teacher.school.schoolType;
  const block = teacher.school.block;

  const sessionTypeWhere =
    meetingType === "HM"
      ? { sessionType: "HM" }
      : meetingType === "NMMS"
        ? { sessionType: { not: "HM" } }
        : {};

  // 1. Fetch Stats
  const attendanceFilter = {
    teacherId,
    ...(meetingType ? { session: sessionTypeWhere } : {}),
  };

  const [totalAttendance, presentCount, absentCount] = await Promise.all([
    prisma.attendance.count({ where: attendanceFilter }),
    prisma.attendance.count({ where: { ...attendanceFilter, status: "present" } }),
    prisma.attendance.count({ where: { ...attendanceFilter, status: "absent" } }),
  ]);

  const attendanceRate =
    totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : null;

  // 2. Fetch Scheduled Sessions assigned to this teacher
  const sessions = await prisma.session.findMany({
    where: {
      isPublished: true,
      ...sessionTypeWhere,
      AND: [
        {
          OR: [
            { categoryRules: { none: {} } },
            ...(categoryType
              ? [{ categoryRules: { some: { categoryType } } }]
              : []),
          ],
        },
        {
          OR: [
            { schoolTypeRules: { none: {} } },
            ...(schoolType
              ? [{ schoolTypeRules: { some: { schoolType } } }]
              : []),
          ],
        },
        {
          OR: [
            { blockRules: { none: {} } },
            ...(block ? [{ blockRules: { some: { block } } }] : []),
          ],
        },
      ],
    },
    include: {
      attendance: {
        where: { teacherId },
        select: { status: true, markedAt: true },
      },
    },
    orderBy: { sessionDate: "desc" },
  });

  const assignedSessions = sessions.map((s) => ({
    id: s.id,
    sessionType: s.sessionType,
    title: s.title,
    description: s.description,
    sessionDate: s.sessionDate.toISOString(),
    startTime: s.startTime ? s.startTime.toISOString() : null,
    endTime: s.endTime ? s.endTime.toISOString() : null,
    generalMeetUrl: s.generalMeetUrl,
    isAttendanceOpen: s.isAttendanceOpen,
    userAttendance: s.attendance[0] ?? null,
  }));

  // 3. Fetch Recent Attendance History
  const recentAttendanceRows = await prisma.attendance.findMany({
    where: attendanceFilter,
    include: { session: { select: { title: true, sessionDate: true } } },
    orderBy: { markedAt: "desc" },
    take: 5,
  });

  const recentAttendance = recentAttendanceRows.map((a) => ({
    id: a.id,
    status: a.status,
    markedAt: a.markedAt ? a.markedAt.toISOString() : null,
    session: {
      title: a.session.title,
      sessionDate: a.session.sessionDate.toISOString(),
    },
  }));

  return {
    teacher,
    stats: {
      totalAttendance,
      presentCount,
      absentCount,
      attendanceRate,
    },
    assignedSessions,
    recentAttendance,
  };
}
