
import React, {
  useEffect,
  useState,
} from "react";

import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import type {
  BookingRequest,
  BookingStatus,
} from "@/constants/bookingData";

// ==================== COLORS ====================

const C = {
  navy: "#173B91",
  blue: "#2859D8",
  cyan: "#0F9488",
  white: "#FFFFFF",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
  bg: "#F0F4FC",
  green: "#168452",
  amber: "#B7791F",
  red: "#CE4653",
};

type IconName =
  React.ComponentProps<typeof Ionicons>["name"];

// ==================== PROPS ====================

type Props = {
  visible: boolean;
  booking: BookingRequest | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (
    id: string,
    reason: string
  ) => void;
};

// ==================== HELPERS ====================

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatDate(value: string) {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})/.exec(value);

  if (!match) return value || "-";

  const month = Number(match[2]) - 1;

  if (month < 0 || month > 11) {
    return value;
  }

  return (
    `${Number(match[3])} ` +
    `${MONTHS[month]} ` +
    match[1]
  );
}

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return "GR";

  if (words.length === 1) {
    return words[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    words[0][0] +
    words[words.length - 1][0]
  ).toUpperCase();
}

function getStatusStyle(
  status: BookingStatus
) {
  if (status === "Pending") {
    return {
      label: "Menunggu Persetujuan",
      color: C.amber,
      bg: "#FFF3DF",
      icon: "time-outline" as IconName,
    };
  }

  if (status === "Disetujui") {
    return {
      label: "Disetujui",
      color: C.green,
      bg: "#E1F7EB",
      icon:
        "checkmark-circle-outline" as IconName,
    };
  }

  if (status === "Ditolak") {
    return {
      label: "Ditolak",
      color: C.red,
      bg: "#FFE8E8",
      icon:
        "close-circle-outline" as IconName,
    };
  }

  return {
    label: String(status),
    color: C.body,
    bg: "#EEF2F7",
    icon:
      "information-circle-outline" as IconName,
  };
}

// ==================== SUBCOMPONENTS ====================

function SectionTitle({
  icon,
  title,
  subtitle,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionIcon}>
        <Ionicons
          name={icon}
          size={19}
          color={C.blue}
        />
      </View>

      <View style={styles.sectionText}>
        <Text style={styles.sectionTitle}>
          {title}
        </Text>

        {!!subtitle && (
          <Text style={styles.sectionSubtitle}>
            {subtitle}
          </Text>
        )}
      </View>
    </View>
  );
}

function DetailItem({
  icon,
  label,
  value,
  last = false,
}: {
  icon: IconName;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.detailItem,
        !last && styles.detailBorder,
      ]}
    >
      <View style={styles.detailIcon}>
        <Ionicons
          name={icon}
          size={18}
          color={C.blue}
        />
      </View>

      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>
          {label}
        </Text>

        <Text
          style={styles.detailValue}
          selectable
        >
          {value || "-"}
        </Text>
      </View>
    </View>
  );
}

// ==================== MAIN MODAL ====================

export default function BookingDetailModal({
  visible,
  booking,
  onClose,
  onApprove,
  onReject,
}: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const [rejectMode, setRejectMode] =
    useState(false);

  const [
    rejectionReason,
    setRejectionReason,
  ] = useState("");

  const [reasonError, setReasonError] =
    useState("");

  // Reset ketika membuka pengajuan berbeda.
  useEffect(() => {
    if (!visible) return;

    setRejectMode(false);
    setRejectionReason("");
    setReasonError("");
  }, [visible, booking?.id]);

  // ==================== ACTIONS ====================

  const closeModal = () => {
    onClose();
  };

  const handleApprove = () => {
    if (!booking) return;
    if (booking.status !== "Pending") return;

    // Konfirmasi dan update Supabase
    // ditangani halaman Peminjaman.
    onApprove(booking.id);
  };

  const openRejectForm = () => {
    if (!booking) return;
    if (booking.status !== "Pending") return;

    setRejectMode(true);
    setReasonError("");
  };

  const cancelReject = () => {
    setRejectMode(false);
    setReasonError("");
  };

  const submitRejection = () => {
    if (!booking) return;
    if (booking.status !== "Pending") return;

    const reason = rejectionReason.trim();

    if (!reason) {
      setReasonError(
        "Alasan penolakan wajib diisi."
      );
      return;
    }

    if (reason.length < 5) {
      setReasonError(
        "Tuliskan alasan penolakan yang lebih jelas, minimal 5 karakter."
      );
      return;
    }

    setReasonError("");

    // Jangan reset alasan di sini.
    // Jika konfirmasi dibatalkan,
    // isi formulir tetap tersedia.
    onReject(booking.id, reason);
  };

  // ==================== RENDER ====================

  const pending =
    booking?.status === "Pending";

  const status = booking
    ? getStatusStyle(booking.status)
    : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={
        wide ? "fade" : "slide"
      }
      onRequestClose={closeModal}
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
        <Pressable
          style={styles.backdrop}
          onPress={closeModal}
          accessibilityRole="button"
          accessibilityLabel="Tutup detail peminjaman"
        />

        <View
          style={[
            styles.sheet,
            wide && styles.sheetWide,
          ]}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <Ionicons
                name="document-text-outline"
                size={23}
                color={C.white}
              />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                Detail Peminjaman
              </Text>

              <Text style={styles.headerSubtitle}>
                Informasi pengajuan laboratorium
              </Text>
            </View>

            <Pressable
              onPress={closeModal}
              hitSlop={10}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Tutup modal"
            >
              <Ionicons
                name="close"
                size={20}
                color={C.navy}
              />
            </Pressable>
          </View>

          {booking && status && (
            <>
              {/* SCROLLABLE DETAILS */}
              <ScrollView
                style={styles.body}
                contentContainerStyle={
                  styles.bodyContent
                }
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
              >
                {/* BOOKING STATUS */}
                <View style={styles.bookingHeader}>
                  <View>
                    <Text style={styles.bookingLabel}>
                      ID PENGAJUAN
                    </Text>

                    <Text style={styles.bookingId}>
                      #{booking.id}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          status.bg,
                      },
                    ]}
                  >
                    <Ionicons
                      name={status.icon}
                      size={15}
                      color={status.color}
                    />

                    <Text
                      style={[
                        styles.statusText,
                        { color: status.color },
                      ]}
                    >
                      {status.label}
                    </Text>
                  </View>
                </View>

                {/* TEACHER */}
                <View style={styles.teacherCard}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {getInitials(
                        booking.teacherName
                      )}
                    </Text>
                  </View>

                  <View style={styles.teacherInfo}>
                    <Text style={styles.teacherLabel}>
                      PENGAJUAN OLEH
                    </Text>

                    <Text
                      style={styles.teacherName}
                      numberOfLines={2}
                    >
                      {booking.teacherName}
                    </Text>

                    <Text style={styles.teacherRole}>
                      Guru Pengampu
                    </Text>
                  </View>

                  <Ionicons
                    name="checkmark-circle"
                    size={21}
                    color={C.cyan}
                  />
                </View>

                {/* LABORATORIUM */}
                <View style={styles.section}>
                  <SectionTitle
                    icon="desktop-outline"
                    title="Informasi Laboratorium"
                    subtitle="Ruang yang diajukan untuk dipinjam"
                  />

                  <View style={styles.detailsCard}>
                    <DetailItem
                      icon="business-outline"
                      label="Nama Laboratorium"
                      value={booking.labName}
                    />

                    <DetailItem
                      icon="calendar-outline"
                      label="Tanggal Penggunaan"
                      value={formatDate(
                        booking.date
                      )}
                    />

                    <DetailItem
                      icon="time-outline"
                      label="Waktu Penggunaan"
                      value={
                        `${booking.startTime} – ` +
                        booking.endTime
                      }
                      last
                    />
                  </View>
                </View>

                {/* PEMBELAJARAN */}
                <View style={styles.section}>
                  <SectionTitle
                    icon="school-outline"
                    title="Informasi Pembelajaran"
                    subtitle="Kegiatan yang akan dilaksanakan"
                  />

                  <View style={styles.detailsCard}>
                    <DetailItem
                      icon="people-outline"
                      label="Kelas"
                      value={booking.className}
                    />

                    <DetailItem
                      icon="book-outline"
                      label="Mata Pelajaran"
                      value={booking.subject}
                    />

                    <DetailItem
                      icon="person-outline"
                      label="Jumlah Siswa"
                      value={
                        `${booking.studentCount} siswa`
                      }
                      last
                    />
                  </View>
                </View>

                {/* PURPOSE */}
                <View style={styles.section}>
                  <SectionTitle
                    icon="document-text-outline"
                    title="Tujuan Peminjaman"
                    subtitle="Keperluan penggunaan laboratorium"
                  />

                  <View style={styles.purposeCard}>
                    <Text style={styles.purposeText}>
                      {booking.purpose ||
                        "Tidak ada keterangan."}
                    </Text>
                  </View>
                </View>

                {/* EXISTING REJECTION REASON */}
                {booking.status === "Ditolak" && (
                  <View style={styles.section}>
                    <SectionTitle
                      icon="alert-circle-outline"
                      title="Informasi Penolakan"
                    />

                    <View style={styles.rejectionInfo}>
                      <Ionicons
                        name="close-circle-outline"
                        size={21}
                        color={C.red}
                      />

                      <View style={styles.rejectionInfoText}>
                        <Text
                          style={styles.rejectionInfoTitle}
                        >
                          Alasan Penolakan
                        </Text>

                        <Text
                          style={styles.rejectionInfoReason}
                        >
                          {booking.rejectionReason ||
                            "Alasan tidak tersedia."}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* APPROVED NOTICE */}
                {booking.status === "Disetujui" && (
                  <View style={styles.approvedNotice}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={22}
                      color={C.green}
                    />

                    <Text style={styles.approvedNoticeText}>
                      Pengajuan ini telah disetujui.
                      Tidak ada tindakan lanjutan
                      yang tersedia pada modal ini.
                    </Text>
                  </View>
                )}

                {/* PENDING NOTICE */}
                {pending && !rejectMode && (
                  <View style={styles.pendingNotice}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color={C.blue}
                    />

                    <Text style={styles.pendingNoticeText}>
                      Periksa informasi pengajuan
                      sebelum memberikan keputusan.
                      Pastikan jadwal dan kapasitas
                      laboratorium sesuai kebutuhan.
                    </Text>
                  </View>
                )}
              </ScrollView>

              {/* FIXED FOOTER */}
              {pending ? (
                <View style={styles.footer}>
                  {rejectMode ? (
                    <>
                      <View style={styles.rejectHeading}>
                        <View
                          style={styles.rejectHeadingIcon}
                        >
                          <Ionicons
                            name="close-circle-outline"
                            size={20}
                            color={C.red}
                          />
                        </View>

                        <View
                          style={styles.rejectHeadingText}
                        >
                          <Text
                            style={styles.rejectTitle}
                          >
                            Alasan Penolakan
                          </Text>

                          <Text
                            style={styles.rejectSubtitle}
                          >
                            Jelaskan mengapa pengajuan
                            tidak dapat disetujui.
                          </Text>
                        </View>
                      </View>

                      <TextInput
                        style={[
                          styles.reasonInput,
                          !!reasonError &&
                            styles.reasonInputError,
                        ]}
                        placeholder="Contoh: Laboratorium sudah digunakan pada jam tersebut."
                        placeholderTextColor="#94A3B8"
                        value={rejectionReason}
                        onChangeText={(value) => {
                          setRejectionReason(value);
                          setReasonError("");
                        }}
                        multiline
                        maxLength={500}
                        textAlignVertical="top"
                        accessibilityLabel="Alasan penolakan"
                      />

                      <View
                        style={styles.reasonBottom}
                      >
                        <Text
                          style={[
                            styles.reasonCounter,
                            !!reasonError && {
                              color: C.red,
                            },
                          ]}
                        >
                          {reasonError ||
                            `${rejectionReason.length}/500 karakter`}
                        </Text>
                      </View>

                      <View style={styles.actions}>
                        <Pressable
                          onPress={cancelReject}
                          accessibilityRole="button"
                          style={({ pressed }) => [
                            styles.cancelButton,
                            pressed &&
                              styles.pressed,
                          ]}
                        >
                          <Ionicons
                            name="arrow-back-outline"
                            size={17}
                            color={C.blue}
                          />

                          <Text
                            style={styles.cancelText}
                          >
                            Kembali
                          </Text>
                        </Pressable>

                        <Pressable
                          onPress={submitRejection}
                          accessibilityRole="button"
                          style={({ pressed }) => [
                            styles.rejectConfirmButton,
                            pressed &&
                              styles.pressed,
                          ]}
                        >
                          <Ionicons
                            name="close-circle-outline"
                            size={17}
                            color={C.white}
                          />

                          <Text
                            style={styles.rejectConfirmText}
                          >
                            Tolak Pengajuan
                          </Text>
                        </Pressable>
                      </View>
                    </>
                  ) : (
                    <View style={styles.actions}>
                      <Pressable
                        onPress={openRejectForm}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.rejectButton,
                          pressed &&
                            styles.pressed,
                        ]}
                      >
                        <Ionicons
                          name="close-circle-outline"
                          size={18}
                          color={C.red}
                        />

                        <Text
                          style={styles.rejectButtonText}
                        >
                          Tolak
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={handleApprove}
                        accessibilityRole="button"
                        style={({ pressed }) => [
                          styles.approveButton,
                          pressed &&
                            styles.pressed,
                        ]}
                      >
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={19}
                          color={C.white}
                        />

                        <Text
                          style={styles.approveText}
                        >
                          Setujui Pengajuan
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.footer}>
                  <Pressable
                    onPress={closeModal}
                    accessibilityRole="button"
                    style={styles.doneButton}
                  >
                    <Text style={styles.doneButtonText}>
                      Tutup Detail
                    </Text>
                  </Pressable>
                </View>
              )}
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ==================== STYLES ====================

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
    backgroundColor: "rgba(15,23,42,0.58)",
  },

  sheet: {
    width: "100%",
    maxWidth: 650,
    maxHeight: "92%",
    flexShrink: 1,
    backgroundColor: C.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },

  sheetWide: {
    maxHeight: "88%",
    borderRadius: 24,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: C.navy,
    paddingHorizontal: 18,
    paddingVertical: 17,
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor:
      "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    color: C.white,
    fontSize: 17,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: "#D4E3FF",
    fontSize: 11,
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

  // BODY
  body: {
    flexShrink: 1,
    minHeight: 0,
  },

  bodyContent: {
    padding: 17,
    paddingBottom: 27,
  },

  bookingHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },

  bookingLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
  },

  bookingId: {
    color: C.navy,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 4,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 11,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "800",
  },

  // TEACHER
  teacherCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    color: C.blue,
    fontSize: 16,
    fontWeight: "900",
  },

  teacherInfo: {
    flex: 1,
  },

  teacherLabel: {
    color: C.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.5,
  },

  teacherName: {
    color: C.heading,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 4,
  },

  teacherRole: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  // SECTIONS
  section: {
    marginTop: 24,
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 13,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionText: {
    flex: 1,
  },

  sectionTitle: {
    color: C.heading,
    fontSize: 14,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: C.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  detailsCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    paddingHorizontal: 14,
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 14,
  },

  detailBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F7",
  },

  detailIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#F0F4FC",
    alignItems: "center",
    justifyContent: "center",
  },

  detailText: {
    flex: 1,
    minWidth: 0,
  },

  detailLabel: {
    color: C.muted,
    fontSize: 11,
    marginBottom: 5,
  },

  detailValue: {
    color: C.heading,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 19,
  },

  // PURPOSE
  purposeCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    padding: 15,
  },

  purposeText: {
    color: C.body,
    fontSize: 12,
    lineHeight: 21,
  },

  // NOTICES
  rejectionInfo: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#FFE8E8",
    borderRadius: 14,
    padding: 14,
  },

  rejectionInfoText: {
    flex: 1,
  },

  rejectionInfoTitle: {
    color: C.red,
    fontSize: 12,
    fontWeight: "800",
  },

  rejectionInfoReason: {
    color: C.body,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
  },

  approvedNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#E1F7EB",
    borderRadius: 14,
    padding: 14,
    marginTop: 22,
  },

  approvedNoticeText: {
    flex: 1,
    color: C.green,
    fontSize: 11,
    lineHeight: 19,
  },

  pendingNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: "#E8EFFF",
    borderRadius: 14,
    padding: 14,
    marginTop: 22,
  },

  pendingNoticeText: {
    flex: 1,
    color: C.body,
    fontSize: 11,
    lineHeight: 19,
  },

  // FOOTER
  footer: {
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    padding: 16,
    paddingBottom:
      Platform.OS === "ios" ? 25 : 16,
  },

  actions: {
    flexDirection: "row",
    gap: 10,
  },

  rejectButton: {
    flex: 1,
    minHeight: 47,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    backgroundColor: "#FFF0F0",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },

  rejectButtonText: {
    color: C.red,
    fontSize: 12,
    fontWeight: "800",
  },

  approveButton: {
    flex: 1.55,
    minHeight: 47,
    borderRadius: 12,
    backgroundColor: C.green,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 8,
  },

  approveText: {
    color: C.white,
    fontSize: 11,
    fontWeight: "800",
    textAlign: "center",
  },

  rejectHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },

  rejectHeadingIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: "#FFE8E8",
    alignItems: "center",
    justifyContent: "center",
  },

  rejectHeadingText: {
    flex: 1,
  },

  rejectTitle: {
    color: C.heading,
    fontSize: 13,
    fontWeight: "800",
  },

  rejectSubtitle: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },

  reasonInput: {
    minHeight: 85,
    maxHeight: 115,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: "#F8FAFF",
    color: C.heading,
    fontSize: 12,
    lineHeight: 19,
  },

  reasonInputError: {
    borderColor: C.red,
  },

  reasonBottom: {
    minHeight: 25,
    justifyContent: "center",
  },

  reasonCounter: {
    fontSize: 10,
    color: C.muted,
    textAlign: "right",
  },

  cancelButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: "#E8EFFF",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },

  cancelText: {
    color: C.blue,
    fontSize: 11,
    fontWeight: "800",
  },

  rejectConfirmButton: {
    flex: 1.6,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: C.red,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 8,
  },

  rejectConfirmText: {
    color: C.white,
    fontSize: 11,
    fontWeight: "800",
    textAlign: "center",
  },

  doneButton: {
    minHeight: 46,
    backgroundColor: C.blue,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  doneButtonText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.76,
  },
});
