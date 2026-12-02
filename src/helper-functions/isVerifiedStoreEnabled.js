/**
 * Returns whether the verified store/provider feature is enabled in configData.
 */
const isVerifiedStoreEnabled = (configData) => {
  if (!configData) return true;
  if (
    configData.verified_store_status === 0 ||
    configData.verified_store_status === false ||
    configData.is_verified_store === 0 ||
    configData.is_verified_store === false
  ) {
    return false;
  }
  return true;
};

export default isVerifiedStoreEnabled;
