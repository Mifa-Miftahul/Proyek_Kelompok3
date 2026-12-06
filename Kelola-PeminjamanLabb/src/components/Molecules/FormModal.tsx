
import React, {
  useRef,
  useState,
} from "react";

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  white: "#FFFFFF",
  background: "#F0F4FC",
  heading: "#132445",
  muted: "#74829A",
  border: "#E2E9F5",
  red: "#CE4653",
};

} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import ActionButton from './ActionButton';

const COLORS = {
  navy: '#223F91',
  white: '#FFFFFF',
  text: '#1E293B',
  muted: '#64748B',
  border: '#E2E8F0',
  background: '#F5F7FB',
};

type FormModalProps = {
  visible: boolean;
  title: string;
  subtitle?: string;
  submitLabel?: string;
  onClose: () => void;
  onSubmit?: () => void | Promise<void>;
  onSubmit?: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
  errorMessage?: string;
};

export default function FormModal({
  visible,
  title,
  subtitle,
  submitLabel = "Simpan",
  onClose,
  onSubmit,
  footer,
  children,
  errorMessage,
}: FormModalProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const [submitting, setSubmitting] =
    useState(false);

  const [submitError, setSubmitError] =
    useState("");

  const submitLock = useRef(false);

  // ==================== SUBMIT ====================

  const handleSubmitPress = async () => {
    console.log(
      "[SILAKOM] Tombol submit FormModal ditekan"
    );

    if (!onSubmit || submitLock.current) {
      return;
    }

    submitLock.current = true;
    setSubmitting(true);
    setSubmitError("");

    try {
      await onSubmit();
    } catch (error: unknown) {
      console.error(
        "[SILAKOM] FormModal submit gagal:",
        error
      );

      setSubmitError(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan data. Silakan coba kembali."
      );
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (submitLock.current) {
      return;
    }

    setSubmitError("");
    onClose();
  };

  const displayedError =
    errorMessage || submitError;

  // ==================== RENDER ====================
  const wide = useWindowDimensions().width >= 768;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={wide ? "fade" : "slide"}
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={[
          styles.overlay,
          wide && styles.overlayWide,
        ]}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        {/* BACKDROP */}
        <Pressable
          style={styles.backdrop}
          onPress={handleClose}
      animationType={wide ? 'fade' : 'slide'}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        style={[styles.overlay, wide && styles.overlayWide]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup modal"
        />

        {/* MODAL CONTENT */}
        <View
          style={[
            styles.sheet,
            wide && styles.sheetWide,
          ]}
        >
          {/* HEADER */}
        <View
          style={[styles.sheet, wide && styles.sheetWide]}
        >
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons
                name={
                  title.toLowerCase().includes("edit")
                    ? "create-outline"
                    : "calendar-outline"
                }
                size={22}
                color={C.white}
              />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.title}>
                {title}
              </Text>

              {!!subtitle && (
                <Text
                  style={styles.subtitle}
                  numberOfLines={2}
                >
                  {subtitle}
                </Text>
              <Text style={styles.title}>{title}</Text>

              {!!subtitle && (
                <Text style={styles.subtitle}>{subtitle}</Text>
              )}
            </View>

            <Pressable
              onPress={handleClose}
              disabled={submitting}
              hitSlop={10}
              onPress={onClose}
              hitSlop={10}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Tutup form"
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="close"
                size={20}
                color={C.navy}
                color={COLORS.muted}
              />
            </Pressable>
          </View>

          {/* FORM */}
          <ScrollView
            style={styles.body}
            contentContainerStyle={
              styles.bodyContent
            }
            contentContainerStyle={styles.bodyContent}
            keyboardShouldPersistTaps="always"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {children}
          </ScrollView>

          {/* FOOTER */}
          <View style={styles.footerSection}>
            {!!displayedError && (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={C.red}
                />

                <Text style={styles.errorText}>
                  {displayedError}
                </Text>
              </View>
            )}

            {footer ?? (
              <View style={styles.footer}>
                <Pressable
                  onPress={handleClose}
                  disabled={submitting}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.cancelButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.cancelText}>
                    Batal
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleSubmitPress}
                  disabled={
                    submitting || !onSubmit
                  }
                  accessibilityRole="button"
                  accessibilityLabel={submitLabel}
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && styles.pressed,
                    submitting &&
                      styles.disabledButton,
                  ]}
                >
                  {submitting ? (
                    <ActivityIndicator
                      size="small"
                      color={C.white}
                    />
                  ) : (
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={19}
                      color={C.white}
                    />
                  )}

                  <Text style={styles.submitText}>
                    {submitting
                      ? "Memproses..."
                      : submitLabel}
                  </Text>
                </Pressable>
              </View>
                <ActionButton
                  label={submitLabel}
                  icon="checkmark"
                  onPress={() => onSubmit?.()}
                  style={styles.footerButton}
                />
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },

  overlayWide: {
    justifyContent: "center",
    padding: 24,
  },

  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(15,23,42,0.55)",
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    zIndex: 0,
  },

  sheet: {
    width: "100%",
    maxWidth: 560,
    maxHeight: "90%",
    flexShrink: 1,
    backgroundColor: C.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    maxHeight: '90%',
    flexShrink: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
    zIndex: 1,
    elevation: 8,
  },

  sheetWide: {
    maxHeight: "88%",
    borderRadius: 24,
  },

  header: {
    backgroundColor: C.navy,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingHorizontal: 18,
    paddingVertical: 17,
  },

  headerIcon: {
    width: 41,
    height: 41,
    borderRadius: 12,
    backgroundColor:
      "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    color: C.white,
    fontSize: 17,
    fontWeight: "800",
  },

  subtitle: {
    color: "#DCE7FF",
    fontSize: 11,
    lineHeight: 16,
    marginTop: 5,
  },

  closeButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
  },

  pressed: {
    opacity: 0.75,
  },

  headerText: {
    flex: 1,
  },
  title: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  subtitle: {
    color: '#DCE7FF',
    fontSize: 10,
    marginTop: 4,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
  },
  body: {
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  },

  bodyContent: {
  bodyContent: {
    padding: 18,
    paddingBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    padding: 18,
    paddingBottom: 24,
  },

  footerSection: {
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  footer: {
    flexDirection: "row",
    gap: 11,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom:
      Platform.OS === "ios" ? 25 : 16,
  },

  cancelButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },

  cancelText: {
    color: C.muted,
    fontSize: 13,
    fontWeight: "800",
  },

  submitButton: {
    flex: 1.5,
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: C.blue,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 9,
  },

  submitText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
    textAlign: "center",
  },

  disabledButton: {
    opacity: 0.65,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFF0F0",
    padding: 11,
    gap: 9,
    marginHorizontal: 16,
    marginTop: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
  },

  errorText: {
    flex: 1,
    color: C.red,
    fontSize: 11,
    lineHeight: 18,
    fontWeight: "600",
  },
  footerButton: {
    flex: 1,
  },
});
