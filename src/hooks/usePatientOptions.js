import { useApi } from "./useApi.js";
import { api } from "../services/api.js";

// The doctor's own patients (id + name) for the "select patient" dropdowns.
export function usePatientOptions() {
  const { data, loading, error } = useApi(() => api.get("/doctor/patients?limit=100"), []);
  return { patients: data?.data.patients ?? [], loading, error };
}
