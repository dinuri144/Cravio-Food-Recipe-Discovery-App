module.exports = {
  preset: '@react-native/jest-preset',
  transformIgnorePatterns: [
    'node_modules\\\\(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|immer|react-redux|react-native-safe-area-context|react-native-screens|react-native-vector-icons)\\\\)',
  ],
};
