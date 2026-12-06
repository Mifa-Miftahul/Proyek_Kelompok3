import { useEffect, useRef } from "react";
import { testSupabaseConnection } from "@/lib/testSupabase";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";

import LoginHeader from "@/components/Molecules/LoginHeader";
import LoginForm from "@/components/Organisms/LoginForm";

const COLORS = {
  page: "#F4F7FB",
  surface: "#FFFFFF",
  border: "#E2E8F0",
};

export default function Login() {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(18)).current;

  const formOpacity = useRef(new Animated.Value(0)).current;
  const formY = useRef(new Animated.Value(28)).current;

  useEffect(() => {
    testSupabaseConnection();

    const entrance = Animated.sequence([
      Animated.parallel([
        Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(heroY, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(formOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(formY, {
          toValue: 0,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]);

    entrance.start();

    return () => entrance.stop();
  }, [heroOpacity, heroY, formOpacity, formY]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="dark-content" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isWide && styles.scrollWide,
        ]}
      >
        <View style={styles.container}>
          <View style={styles.backgroundDecorTop} />
          <View style={styles.backgroundDecorBottom} />

          <Animated.View
            style={[
              styles.heroWrap,
              {
                opacity: heroOpacity,
                transform: [{ translateY: heroY }],
              },
            ]}
          >
            <LoginHeader />
          </Animated.View>

          <Animated.View
            style={[
              styles.formCard,
              isWide && styles.formCardWide,
              {
                opacity: formOpacity,
                transform: [{ translateY: formY }],
              },
            ]}
          >
            <LoginForm />
          </Animated.View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.page,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 32,
  },

  scrollWide: {
    justifyContent: "center",
    paddingVertical: 48,
  },

  container: {
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    position: "relative",
  },

  backgroundDecorTop: {
    position: "absolute",
    top: 28,
    right: -12,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(59,130,246,0.10)",
  },

  backgroundDecorBottom: {
    position: "absolute",
    top: 170,
    left: -20,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(30,58,138,0.06)",
  },

  heroWrap: {
    marginBottom: 22,
  },

  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 22,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 22,
    elevation: 6,
  },

  formCardWide: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
});