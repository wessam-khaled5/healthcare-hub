import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/lib/api";

const initialState = {
  stats: null,
  users: [],
  doctors: [],
  patients: [],
  specialties: [],
  appointments: [],
  isLoading: false,
  error: null,
};

/* ============================================================
   DASHBOARD STATS
   ============================================================ */
export const fetchDashboardStats = createAsyncThunk(
  "admin/fetchDashboardStats",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/dashboard");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch stats");
    }
  }
);

/* ============================================================
   USERS
   ============================================================ */
export const fetchUsers = createAsyncThunk("admin/fetchUsers", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/admin/users");
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
  }
});

export const blockUnblockUser = createAsyncThunk(
  "admin/blockUnblock",
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/admin/users/${id}/block`);
      return { id, isBlocked: res.data.isBlocked };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update user");
    }
  }
);

export const deleteUser = createAsyncThunk("admin/deleteUser", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/admin/users/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to delete user");
  }
});

/* ============================================================
   DOCTORS
   ============================================================ */
export const fetchDoctors = createAsyncThunk(
  "admin/fetchDoctors",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/doctors");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch doctors");
    }
  }
);

export const approveDoctor = createAsyncThunk(
  "admin/approveDoctor",
  async (id, { rejectWithValue }) => {
    try {
      await api.patch(`/admin/doctors/${id}/approve`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to approve doctor");
    }
  }
);

export const updateDoctor = createAsyncThunk(
  "admin/updateDoctor",
  async ({ id, data }, { dispatch, rejectWithValue }) => {
    try {
      await api.put(`/admin/doctors/${id}`, data);
      // Re-sync the list so the table reflects the saved record.
      dispatch(fetchDoctors());
      return { id, data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update doctor");
    }
  }
);

/* ============================================================
   PATIENTS
   ============================================================ */
export const fetchPatients = createAsyncThunk(
  "admin/fetchPatients",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/patients");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch patients");
    }
  }
);

export const updatePatient = createAsyncThunk(
  "admin/updatePatient",
  async ({ id, data }, { dispatch, rejectWithValue }) => {
    try {
      await api.put(`/admin/patients/${id}`, data);
      dispatch(fetchPatients());
      return { id, data };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update patient");
    }
  }
);

/* ============================================================
   SPECIALTIES
   ============================================================ */
export const fetchSpecialties = createAsyncThunk(
  "admin/fetchSpecialties",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/specialties");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch specialties");
    }
  }
);

export const createSpecialty = createAsyncThunk(
  "admin/createSpecialty",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/admin/specialties", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create specialty");
    }
  }
);

export const updateSpecialty = createAsyncThunk(
  "admin/updateSpecialty",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/admin/specialties/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update specialty");
    }
  }
);

export const deleteSpecialty = createAsyncThunk(
  "admin/deleteSpecialty",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/admin/specialties/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete specialty");
    }
  }
);

/* ============================================================
   APPOINTMENTS
   ============================================================ */
export const fetchAppointments = createAsyncThunk(
  "admin/fetchAppointments",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/admin/appointments");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch appointments");
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Stats
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      })

      // Users
      .addCase(fetchUsers.pending, (state) => { state.isLoading = true; })
      .addCase(fetchUsers.fulfilled, (state, action) => { state.isLoading = false; state.users = action.payload; })
      .addCase(fetchUsers.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(blockUnblockUser.fulfilled, (state, action) => {
        const { id, isBlocked } = action.payload;
        const apply = (list) => {
          const item = list.find((u) => u._id === id);
          if (item) item.isBlocked = isBlocked;
        };
        apply(state.users);
        apply(state.doctors);
        apply(state.patients);
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        const id = action.payload;
        state.users = state.users.filter((u) => u._id !== id);
        state.doctors = state.doctors.filter((u) => u._id !== id);
        state.patients = state.patients.filter((u) => u._id !== id);
      })

      // Doctors
      .addCase(fetchDoctors.pending, (state) => { state.isLoading = true; })
      .addCase(fetchDoctors.fulfilled, (state, action) => { state.isLoading = false; state.doctors = action.payload; })
      .addCase(fetchDoctors.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(approveDoctor.fulfilled, (state, action) => {
        const id = action.payload;
        const inUsers = state.users.find((u) => u._id === id);
        if (inUsers) inUsers.isApproved = true;
        const inDoctors = state.doctors.find((u) => u._id === id);
        if (inDoctors) inDoctors.isApproved = true;
      })

      // Patients
      .addCase(fetchPatients.pending, (state) => { state.isLoading = true; })
      .addCase(fetchPatients.fulfilled, (state, action) => { state.isLoading = false; state.patients = action.payload; })
      .addCase(fetchPatients.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })

      // Specialties
      .addCase(fetchSpecialties.pending, (state) => { state.isLoading = true; })
      .addCase(fetchSpecialties.fulfilled, (state, action) => { state.isLoading = false; state.specialties = action.payload; })
      .addCase(fetchSpecialties.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      .addCase(createSpecialty.fulfilled, (state, action) => { state.specialties.push(action.payload); })
      .addCase(updateSpecialty.fulfilled, (state, action) => {
        const idx = state.specialties.findIndex((s) => s._id === action.payload._id);
        if (idx !== -1) state.specialties[idx] = action.payload;
      })
      .addCase(deleteSpecialty.fulfilled, (state, action) => {
        state.specialties = state.specialties.filter((s) => s._id !== action.payload);
      })

      // Appointments
      .addCase(fetchAppointments.pending, (state) => { state.isLoading = true; })
      .addCase(fetchAppointments.fulfilled, (state, action) => { state.isLoading = false; state.appointments = action.payload; })
      .addCase(fetchAppointments.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
