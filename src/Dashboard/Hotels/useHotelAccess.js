import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axiosClient from "@/api/axiosClient";
import { ROLES } from "@/config/config";
import { setHotelAccess } from "@/reducers/users";
import { getHotelAccess } from "@/utils/hotelAccess";

/** The signed-in user's Hotels access: "MEMBER", "VIEWER" or "NONE". */
export const useHotelAccess = () => useSelector((s) => getHotelAccess(s.user.value));

/**
 * Asks the server once per sign-in or reload, so access that Admin switched on or off applies
 * without a new login. Mounted once, in App. If the call fails the stored value is kept.
 */
export const useHotelAccessSync = () => {
  const dispatch = useDispatch();
  const token = useSelector((s) => s.user.value?.access_token);
  const role = useSelector((s) => s.user.value?.role);

  useEffect(() => {
    if (!token || role === ROLES.ADMIN || role === ROLES.OWNER) return undefined;
    let active = true;
    axiosClient
      .get("hotel/me", { headers: { Authorization: token } })
      .then((res) => {
        if (active && res.data?.access) dispatch(setHotelAccess(res.data.access));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [token, role, dispatch]);
};
