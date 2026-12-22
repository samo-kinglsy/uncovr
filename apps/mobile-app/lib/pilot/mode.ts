// Only an explicit development launch may open the device-only wallet.
export const isPilot = __DEV__ && process.env.EXPO_PUBLIC_UNCOVR_PILOT === '1';
