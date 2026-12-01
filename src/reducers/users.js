import { createSlice } from "@reduxjs/toolkit";

const initialValue = {
  id: "",
  name: "",
  role: "",
  email_id: "",
  access_token: "",
  refresh_token: "",
  is_change_password: false,
  is_logged_in: false,
  departments: [],
  dataCutoffDate: null,
  hotelAccess: "NONE",
};

export const userSlice = createSlice({
  name: "user",
  initialState: {
    value: initialValue,
  },
  reducers: {
    login: (state, action) => {
      state.value = action.payload;
    },
    logout: (state) => {
      state.value = initialValue;
    },
    setHotelAccess: (state, action) => {
      state.value.hotelAccess = action.payload;
    },
    passwordChanged: (state) => {
      state.value.is_change_password = false;
    },
  },
});

export const { login, logout, passwordChanged, setHotelAccess } = userSlice.actions;

export default userSlice.reducer;
