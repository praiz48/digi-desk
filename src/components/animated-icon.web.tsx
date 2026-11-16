import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import Animated, { Keyframe, Easing } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';

const DURATION = 300;
const ICON_NAME = { ios: 'desktopcomputer', android: 'computer', web: 'computer' } as const;

export function AnimatedSplashOverlay() {
  return null;
}

const keyframe = new Keyframe({
  0: {
    transform: [{ scale: 0 }],
  },
  60: {
    transform: [{ scale: 1.2 }],
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    easing: Easing.elastic(1.2),
  },
});

const logoKeyframe = new Keyframe({
  0: {
    opacity: 0,
  },
  60: {
    transform: [{ scale: 1.2 }],
    opacity: 0,
    easing: Easing.elastic(1.2),
  },
  100: {
    transform: [{ scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(1.2),
  },
});

const glowKeyframe = new Keyframe({
  0: {
    transform: [{ rotateZ: '-180deg' }, { scale: 0.8 }],
    opacity: 0,
  },
  [DURATION / 1000]: {
    transform: [{ rotateZ: '0deg' }, { scale: 1 }],
    opacity: 1,
    easing: Easing.elastic(0.7),
  },
  100: {
    transform: [{ rotateZ: '7200deg' }],
  },
});

export function AnimatedIcon({ size = 128 }: { size?: number }) {
  const glowSize = (201 * size) / 128;

  return (
    <View style={[styles.iconContainer, { width: size, height: size }]}>
      <Animated.View
        entering={glowKeyframe.duration(60 * 1000 * 4)}
        style={[styles.glow, { width: glowSize, height: glowSize }]}>
        <Image style={styles.glowImage} source={require('@/assets/images/logo-glow.png')} />
      </Animated.View>

      <Animated.View
        style={[
          styles.background,
          {
            width: size,
            height: size,
            borderRadius: size * 0.31,
            backgroundColor: Colors.primary,
            experimental_backgroundImage: `linear-gradient(180deg, ${Colors.primaryContainer}, ${Colors.primary})`,
          },
        ]}
        entering={keyframe.duration(DURATION)}
      />

      <Animated.View style={styles.imageContainer} entering={logoKeyframe.duration(DURATION)}>
        <SymbolView
          name={ICON_NAME}
          size={Math.round(size * 0.44)}
          weight="semibold"
          tintColor={Colors.onPrimary}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glow: {
    position: 'absolute',
  },
  glowImage: {
    width: '100%',
    height: '100%',
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  background: {
    position: 'absolute',
  },
});

