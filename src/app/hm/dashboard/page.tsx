import { redirect } from "next/navigation";
import TeacherDashboardClient from "@/components/teacher/teacher-dashboard-client";
import { getTeacherDashboardData } from "@/lib/teacher-dashboard";

export default async function HmDashboardPage() {
  const data = await getTeacherDashboardData("HM");
  if (!data) redirect("/hm");

  return (
    <TeacherDashboardClient
      teacher={data.teacher}
      stats={data.stats}
      assignedSessions={data.assignedSessions}
      recentAttendance={data.recentAttendance}
      fixedMeetingType="HM"
    />
  );
}
