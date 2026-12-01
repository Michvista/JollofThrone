module.exports = function (api) {
  const platform = api.caller((caller) => caller && caller.platform);
  // Web: also down-level newer syntax (??=, ?., ??) so older Android browsers / WebViews
  // (common on budget phones and in WhatsApp's in-app browser) can run the game.
  const legacyWeb =
    platform === 'web'
      ? [
          '@babel/plugin-transform-logical-assignment-operators',
          '@babel/plugin-transform-nullish-coalescing-operator',
          '@babel/plugin-transform-optional-chaining',
        ]
      : [];
  return {
    presets: ['babel-preset-expo'],
    plugins: [...legacyWeb, 'react-native-reanimated/plugin'], // reanimated must stay last
  };
};
