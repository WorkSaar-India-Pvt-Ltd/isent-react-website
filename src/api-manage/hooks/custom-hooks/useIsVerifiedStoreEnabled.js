import { useSelector } from "react-redux";
import isVerifiedStoreEnabled from "helper-functions/isVerifiedStoreEnabled";

/**
 * Hook returning whether the verified store/provider feature is enabled.
 */
const useIsVerifiedStoreEnabled = () => {
  const { configData } = useSelector((state) => state.configData);
  return isVerifiedStoreEnabled(configData);
};

export default useIsVerifiedStoreEnabled;
