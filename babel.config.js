module.exports = function(api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      
      [
        'module-resolver',
        {
          root: ['./src'],
          alias: {
            '@': './src',
            '@components': './src/components',
            '@screens': './src/screens',
            '@hooks': './src/hooks',
            '@store': './src/store',
            '@services': './src/services',
            '@theme': './src/theme',
            '@utils': './src/utils',
            '@types': './src/types',
            '@navigation': './src/navigation',
            '@constants': './src/constants',
            '@context': './src/context',
            '@assets': './src/assets',
          },
        },
      ],
    ],
  };
};