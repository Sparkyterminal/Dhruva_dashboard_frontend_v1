import { useMemo } from "react";
import { useSelector } from "react-redux";

/** The signed-in user and a stable axios config carrying the token. */
export const useAuthConfig = () => {
  const user = useSelector((s) => s.user.value);
  const config = useMemo(() => ({ headers: { Authorization: user?.access_token } }), [user?.access_token]);
  return { user, config };
};
