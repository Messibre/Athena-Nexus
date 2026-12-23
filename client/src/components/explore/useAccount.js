import { useSelector } from "react-redux";
import {
  selectAuthLoading,
  selectUser,
} from "../../redux/selectors/authSelectors";

// "checking" is true until we know if someone is logged in. Pages wait for it, so
// a team never sees the guest version of a page first.
const useAccount = () => {
  const user = useSelector(selectUser);
  const loading = useSelector(selectAuthLoading);

  return {
    id: user?._id || user?.id || "",
    signedIn: Boolean(user),
    checking: loading && !user,
  };
};

export default useAccount;
