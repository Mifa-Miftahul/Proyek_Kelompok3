
import React from "react";

import {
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
  background: "#F0F4FC",
  heading: "#132445",
  body: "#43536A",
  muted: "#74829A",
  border: "#E2E9F5",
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

const DAYS = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

function formatDate(value: string) {
  const match =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(
      value
    );

  if (!match) {
    return value || "-";
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return value;
  }

  return (
    `${DAYS[date.getUTCDay()]}, ` +
    `${day} ${MONTHS[month - 1]} ${year}`
  );
}

function getInitials(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) {
    return "GR";
  }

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
): {
  label: string;
  color: string;
  background: string;
  icon: IconName;
} {
  if (status === "Pending") {
    return {
      label: "Menunggu Persetujuan",
      color: C.amber,
      background: "#FFF3DF",
      icon: "time-outline",
    };
  }

  if (status === "Disetujui") {
    return {
      label: "Disetujui",
      color: C.green,
      background: "#E1F7EB",
      icon: "checkmark-circle-outline",
    };
  }

  if (status === "Ditolak") {
    return {
      label: "Ditolak",
      color: C.red,
      background: "#FFE8E8",
      icon: "close-circle-outline",
    };
  }

  return {
    label: String(status),
    color: C.body,
    background: "#EDF1F7",
    icon: "information-circle-outline",
  };
}

// ==================== SECTION TITLE ====================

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
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Ionicons
          name={icon}
          size={20}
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

// ==================== DETAIL ITEM ====================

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
        !last && styles.detailItemBorder,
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

export default function HistoryDetailModal({
  visible,
  booking,
  onClose,
}: Props) {
  const { width } = useWindowDimensions();

  const wide = width >= 768;

  if (!booking) {
    return null;
  }

  const status = getStatusStyle(
    booking.status
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType={
        wide ? "fade" : "slide"
      }
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View
        style={[
          styles.overlay,
          wide && styles.overlayWide,
        ]}
      >
        {/* BACKDROP */}
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup detail riwayat"
        />

        {/* MODAL */}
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
                name="time-outline"
                size={24}
                color={C.white}
              />
            </View>

            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                Detail Riwayat
              </Text>

              <Text
                style={styles.headerSubtitle}
              >
                Informasi peminjaman laboratorium
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Tutup modal"
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="close"
                size={20}
                color={C.navy}
              />
            </Pressable>
          </View>

          {/* SCROLLABLE BODY */}
          <ScrollView
            style={styles.body}
            contentContainerStyle={
              styles.bodyContent
            }
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {/* IDENTITAS PENGAJUAN */}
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
                      status.background,
                  },
                ]}
              >
                <Ionicons
                  name={status.icon}
                  size={16}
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

            {/* GURU */}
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
                  DIAJUKAN OLEH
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
                name="person-circle-outline"
                size={23}
                color={C.cyan}
              />
            </View>

            {/* INFORMASI LAB */}
            <View style={styles.section}>
              <SectionTitle
                icon="desktop-outline"
                title="Informasi Laboratorium"
                subtitle="Ruang dan waktu penggunaan"
              />

              <View style={styles.detailsCard}>
                <DetailItem
                  icon="business-outline"
                  label="Nama Laboratorium"
                  value={booking.labName}
                />

                <DetailItem
                  icon="calendar-outline"
                  label="Tanggal Peminjaman"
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

            {/* INFORMASI PEMBELAJARAN */}
            <View style={styles.section}>
              <SectionTitle
                icon="school-outline"
                title="Informasi Pembelajaran"
                subtitle="Kegiatan yang tercatat dalam pengajuan"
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

            {/* TUJUAN */}
            <View style={styles.section}>
              <SectionTitle
                icon="document-text-outline"
                title="Tujuan Peminjaman"
                subtitle="Keperluan penggunaan laboratorium"
              />

              <View style={styles.purposeCard}>
                <Text
                  style={styles.purposeText}
                  selectable
                >
                  {booking.purpose ||
                    "Tidak ada keterangan."}
                </Text>
              </View>
            </View>

            {/* INFORMASI STATUS */}
            {booking.status === "Pending" && (
              <View style={styles.pendingNotice}>
                <Ionicons
                  name="time-outline"
                  size={22}
                  color={C.amber}
                />

                <View style={styles.noticeTextArea}>
                  <Text style={styles.pendingTitle}>
                    Menunggu Persetujuan
                  </Text>

                  <Text style={styles.noticeText}>
                    Pengajuan ini masih
                    menunggu keputusan
                    dari Laboran.
                  </Text>
                </View>
              </View>
            )}

            {booking.status ===
              "Disetujui" && (
              <View
                style={styles.approvedNotice}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={22}
                  color={C.green}
                />

                <View style={styles.noticeTextArea}>
                  <Text
                    style={styles.approvedTitle}
                  >
                    Pengajuan Disetujui
                  </Text>

                  <Text style={styles.noticeText}>
                    Permohonan peminjaman
                    ini telah memperoleh
                    persetujuan.
                  </Text>
                </View>
              </View>
            )}

            {booking.status === "Ditolak" && (
              <View style={styles.section}>
                <SectionTitle
                  icon="alert-circle-outline"
                  title="Informasi Penolakan"
                  subtitle="Keterangan keputusan pengajuan"
                />

                <View style={styles.rejectionBox}>
                  <Ionicons
                    name="close-circle-outline"
                    size={22}
                    color={C.red}
                  />

                  <View
                    style={styles.rejectionTextArea}
                  >
                    <Text
                      style={styles.rejectionTitle}
                    >
                      Alasan Penolakan
                    </Text>

                    <Text
                      style={styles.rejectionText}
                      selectable
                    >
                      {booking.rejectionReason ||
                        "Alasan penolakan tidak tersedia."}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {/* FIXED FOOTER */}
          <View style={styles.footer}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.closeAction,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="close-circle-outline"
                size={19}
                color={C.white}
              />

              <Text
                style={styles.closeActionText}
              >
                Tutup Detail
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ==================== STYLES ====================

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.76,
  },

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
    backgroundColor: C.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    elevation: 10,
  },

  sheetWide: {
    maxHeight: "88%",
    borderRadius: 24,
  },

  // HEADER
  header: {
    backgroundColor: C.navy,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 17,
  },

  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor:
      "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    color: C.white,
    fontSize: 17,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: "#D4E3FF",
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

  // BODY
  body: {
    flexShrink: 1,
    minHeight: 0,
  },

  bodyContent: {
    padding: 17,
    paddingBottom: 28,
  },

  bookingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 15,
  },

  bookingLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.7,
  },

  bookingId: {
    color: C.navy,
    fontSize: 18,
    fontWeight: "900",
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  // TEACHER
  teacherCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 17,
    padding: 14,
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
    minWidth: 0,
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
    marginTop: 5,
  },

  // SECTIONS
  section: {
    marginTop: 24,
  },

  sectionHeader: {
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

  // DETAIL CARDS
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

  detailItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F7",
  },

  detailIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: "#F0F4FC",
    justifyContent: "center",
    alignItems: "center",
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

  // STATUS NOTICES
  pendingNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    padding: 15,
    backgroundColor: "#FFF3DF",
    borderRadius: 14,
    marginTop: 24,
  },

  approvedNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    padding: 15,
    backgroundColor: "#E1F7EB",
    borderRadius: 14,
    marginTop: 24,
  },

  noticeTextArea: {
    flex: 1,
  },

  pendingTitle: {
    color: C.amber,
    fontSize: 12,
    fontWeight: "800",
  },

  approvedTitle: {
    color: C.green,
    fontSize: 12,
    fontWeight: "800",
  },

  noticeText: {
    color: C.body,
    fontSize: 11,
    lineHeight: 19,
    marginTop: 5,
  },

  // REJECTION
  rejectionBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
    padding: 15,
    backgroundColor: "#FFE8E8",
    borderRadius: 14,
  },

  rejectionTextArea: {
    flex: 1,
  },

  rejectionTitle: {
    color: C.red,
    fontSize: 12,
    fontWeight: "800",
  },

  rejectionText: {
    color: C.body,
    fontSize: 12,
    lineHeight: 20,
    marginTop: 7,
  },

  // FOOTER
  footer: {
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom:
      Platform.OS === "ios" ? 25 : 16,
  },

  closeAction: {
    minHeight: 47,
    backgroundColor: C.blue,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  closeActionText: {
    color: C.white,
    fontSize: 12,
    fontWeight: "800",
  },
});
