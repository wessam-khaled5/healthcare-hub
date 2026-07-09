// Normalize API response shapes for consistent UI usage
export function getDoctorName(doctor) {
  return doctor?.userId?.name ?? doctor?.user?.username ?? "Doctor";
}

export function getDoctorEmail(doctor) {
  return doctor?.userId?.email ?? doctor?.user?.email ?? "";
}

export function getSpecialtyName(doctor) {
  return doctor?.specialtyId?.name ?? doctor?.specialty?.name ?? "";
}

export function getPatientName(profile) {
  return profile?.user?.name ?? profile?.user?.username ?? "";
}

export function getPatientEmail(profile) {
  return profile?.user?.email ?? "";
}
